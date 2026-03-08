import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ActivityEventType } from '@prisma/client';

export interface XpAwardConfig {
  LESSON_COMPLETED: number;
  QUIZ_PASSED: number;
  VERSE_MEMORIZED: number;
  MODULE_COMPLETED: number;
  LEVEL_COMPLETED: number;
  DAILY_LOGIN: number;
  REFERRAL_ACCEPTED: number;
  CHALLENGE_COMPLETED: number;
}

@Injectable()
export class XpService {
  private readonly xpConfig: XpAwardConfig = {
    LESSON_COMPLETED: 10,
    QUIZ_PASSED: 20,
    VERSE_MEMORIZED: 15,
    MODULE_COMPLETED: 40,
    LEVEL_COMPLETED: 100,
    DAILY_LOGIN: 5,
    REFERRAL_ACCEPTED: 50,
    CHALLENGE_COMPLETED: 75,
  };

  constructor(private prisma: PrismaService) {}

  async awardXp(
    userId: string,
    eventType: ActivityEventType,
    context?: string,
    multiplier: number = 1,
  ): Promise<number> {
    // Get or create gamification profile
    let profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      profile = await this.prisma.userGamificationProfile.create({
        data: {
          userId,
          totalXp: 0,
          level: 1,
          xpForNextLevel: 100,
          referralCode: this.generateReferralCode(),
        },
      });
    }

    // Calculate XP based on event type
    const baseXp = this.xpConfig[eventType] || 0;
    const xpEarned = Math.floor(baseXp * multiplier);

    // Record activity event
    await this.prisma.activityEvent.create({
      data: {
        userProfileId: profile.id,
        eventType,
        xpEarned,
        context,
      },
    });

    // Update profile XP and recalculate level
    let newLevel = profile.level;
    let newXpForNextLevel = profile.xpForNextLevel;
    let totalXp = profile.totalXp + xpEarned;

    // Check for level ups
    while (totalXp >= newXpForNextLevel) {
      totalXp -= newXpForNextLevel;
      newLevel++;
      newXpForNextLevel = Math.floor(100 * Math.pow(1.1, newLevel - 1));
    }

    await this.prisma.userGamificationProfile.update({
      where: { userId },
      data: {
        totalXp: profile.totalXp + xpEarned,
        level: newLevel,
        xpForNextLevel: newXpForNextLevel,
      },
    });

    return xpEarned;
  }

  async getUserXpStats(userId: string) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
      include: {
        activityEvents: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!profile) {
      return null;
    }

    return {
      totalXp: profile.totalXp,
      level: profile.level,
      xpForNextLevel: profile.xpForNextLevel,
      xpProgress: {
        current: profile.totalXp % profile.xpForNextLevel,
        max: profile.xpForNextLevel,
      },
      recentEvents: profile.activityEvents,
    };
  }

  async getXpLeaderboard(limit: number = 100, offset: number = 0) {
    return this.prisma.userGamificationProfile.findMany({
      take: limit,
      skip: offset,
      orderBy: { totalXp: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async getChurchLeaderboard(churchId: string, limit: number = 50) {
    return this.prisma.userGamificationProfile.findMany({
      take: limit,
      orderBy: { totalXp: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
      where: {
        user: {
          churchId,
        },
      },
    });
  }

  async getLevelLeaderboard(levelId: string, limit: number = 50) {
    return this.prisma.userGamificationProfile.findMany({
      take: limit,
      orderBy: { totalXp: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            enrollments: {
              where: { levelId },
              select: { levelId: true },
            },
            fullName: true,
            avatarUrl: true,
          },
        },
      },
      where: {
        user: {
          enrollments: {
            some: { levelId },
          },
        },
      },
    });
  }

  private generateReferralCode(): string {
    return 'REF' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  getXpConfig(): XpAwardConfig {
    return this.xpConfig;
  }
}
