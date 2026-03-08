import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StreakType } from '@prisma/client';

@Injectable()
export class StreakService {
  constructor(private prisma: PrismaService) {}

  async recordActivity(
    userId: string,
    streakType: StreakType,
  ): Promise<{ currentStreak: number; longestStreak: number }> {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let streak = await this.prisma.streakHistory.findFirst({
      where: {
        userProfileId: profile.id,
        streakType,
      },
    });

    if (!streak) {
      streak = await this.prisma.streakHistory.create({
        data: {
          userProfileId: profile.id,
          streakType,
          currentCount: 1,
          longestCount: 1,
          lastActivityAt: now,
        },
      });
    } else {
      const lastActivityDate = new Date(
        streak.lastActivityAt.getFullYear(),
        streak.lastActivityAt.getMonth(),
        streak.lastActivityAt.getDate(),
      );

      const isToday = lastActivityDate.getTime() === today.getTime();
      const isYesterday =
        new Date(today.getTime() - 24 * 60 * 60 * 1000).getTime() ===
        lastActivityDate.getTime();

      let newCount = streak.currentCount;
      if (!isToday && isYesterday) {
        newCount = streak.currentCount + 1;
      } else if (!isToday && !isYesterday) {
        newCount = 1;
      }

      const newLongest = Math.max(newCount, streak.longestCount);

      streak = await this.prisma.streakHistory.update({
        where: { id: streak.id },
        data: {
          currentCount: newCount,
          longestCount: newLongest,
          lastActivityAt: now,
        },
      });
    }

    // Update profile with current streak
    await this.prisma.userGamificationProfile.update({
      where: { userId },
      data: {
        currentStreak: streak.currentCount,
        longestStreak: streak.longestCount,
        lastLoginDate: now,
      },
    });

    return {
      currentStreak: streak.currentCount,
      longestStreak: streak.longestCount,
    };
  }

  async checkDailyLogin(userId: string): Promise<boolean> {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile || !profile.lastLoginDate) {
      return true;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastLogin = new Date(profile.lastLoginDate);
    lastLogin.setHours(0, 0, 0, 0);

    return today.getTime() > lastLogin.getTime();
  }

  async getUserStreaks(userId: string) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return null;
    }

    const streaks = await this.prisma.streakHistory.findMany({
      where: { userProfileId: profile.id },
    });

    return {
      currentStreak: profile.currentStreak,
      longestStreak: profile.longestStreak,
      streakDetails: streaks,
    };
  }

  async resetExpiredStreaks(): Promise<number> {
    const streaks = await this.prisma.streakHistory.findMany();
    let resetCount = 0;

    for (const streak of streaks) {
      const lastActivityDate = new Date(streak.lastActivityAt);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const daysSinceActivity = Math.floor(
        (today.getTime() - lastActivityDate.getTime()) / (24 * 60 * 60 * 1000),
      );

      if (daysSinceActivity > 1) {
        await this.prisma.streakHistory.update({
          where: { id: streak.id },
          data: { currentCount: 0 },
        });

        resetCount++;
      }
    }

    return resetCount;
  }
}
