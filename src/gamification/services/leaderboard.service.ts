import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LeaderboardService {
  constructor(private prisma: PrismaService) {}

  async getGlobalLeaderboard(limit: number = 100, offset: number = 0) {
    const leaderboard = await this.prisma.userGamificationProfile.findMany({
      skip: offset,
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
    });

    return leaderboard.map((entry, index) => ({
      rank: offset + index + 1,
      userId: entry.userId,
      fullName: entry.user.fullName,
      avatarUrl: entry.user.avatarUrl,
      totalXp: entry.totalXp,
      level: entry.level,
      currentStreak: entry.currentStreak,
    }));
  }

  async getChurchLeaderboard(
    churchId: string,
    limit: number = 50,
    offset: number = 0,
  ) {
    const leaderboard = await this.prisma.userGamificationProfile.findMany({
      skip: offset,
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

    return leaderboard.map((entry, index) => ({
      rank: offset + index + 1,
      userId: entry.userId,
      fullName: entry.user.fullName,
      avatarUrl: entry.user.avatarUrl,
      totalXp: entry.totalXp,
      level: entry.level,
      currentStreak: entry.currentStreak,
    }));
  }

  async getLevelLeaderboard(
    levelId: string,
    limit: number = 50,
    offset: number = 0,
  ) {
    const leaderboard = await this.prisma.userGamificationProfile.findMany({
      skip: offset,
      take: limit,
      orderBy: { totalXp: 'desc' },
      where: {
        user: {
          enrollments: {
            some: { levelId },
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            enrollments: {
              where: { levelId },
              select: {
                progressPercent: true,
                averageScore: true,
              },
            },
          },
        },
      },
    });

    return leaderboard.map((entry, index) => ({
      rank: offset + index + 1,
      userId: entry.userId,
      fullName: entry.user.fullName,
      avatarUrl: entry.user.avatarUrl,
      totalXp: entry.totalXp,
      level: entry.level,
      currentStreak: entry.currentStreak,
      enrollmentProgress:
        entry.user.enrollments.length > 0 ? entry.user.enrollments[0] : null,
    }));
  }

  async getUserRank(userId: string) {
    const userProfile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!userProfile) {
      return null;
    }

    const rank = await this.prisma.userGamificationProfile.count({
      where: {
        totalXp: {
          gt: userProfile.totalXp,
        },
      },
    });

    return {
      globalRank: rank + 1,
      totalXp: userProfile.totalXp,
      level: userProfile.level,
      currentStreak: userProfile.currentStreak,
    };
  }

  async getLeaderboardStats() {
    const totalUsers = await this.prisma.userGamificationProfile.count();
    const topUser = await this.prisma.userGamificationProfile.findFirst({
      orderBy: { totalXp: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    const averageXp = await this.prisma.userGamificationProfile.aggregate({
      _avg: {
        totalXp: true,
      },
    });

    const averageLevel = await this.prisma.userGamificationProfile.aggregate({
      _avg: {
        level: true,
      },
    });

    return {
      totalUsers,
      topUser: topUser ? {
        userId: topUser.userId,
        fullName: topUser.user.fullName,
        totalXp: topUser.totalXp,
        level: topUser.level,
      } : null,
      averageXp: Math.round(averageXp._avg.totalXp || 0),
      averageLevel: Math.round(averageLevel._avg.level || 0),
    };
  }

  async getWeeklyLeaderboard(limit: number = 50) {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const leaderboard = await this.prisma.activityEvent.groupBy({
      by: ['userProfileId'],
      _sum: {
        xpEarned: true,
      },
      where: {
        createdAt: {
          gte: oneWeekAgo,
        },
      },
      orderBy: {
        _sum: {
          xpEarned: 'desc',
        },
      },
      take: limit,
    });

    const result = await Promise.all(
      leaderboard.map(async (entry, index) => {
        const profile = await this.prisma.userGamificationProfile.findUnique({
          where: { id: entry.userProfileId },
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

        return {
          rank: index + 1,
          userId: profile.userId,
          fullName: profile.user.fullName,
          avatarUrl: profile.user.avatarUrl,
          weeklyXp: entry._sum.xpEarned || 0,
          totalXp: profile.totalXp,
          level: profile.level,
        };
      }),
    );

    return result;
  }

  async getMonthlyLeaderboard(limit: number = 50) {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const leaderboard = await this.prisma.activityEvent.groupBy({
      by: ['userProfileId'],
      _sum: {
        xpEarned: true,
      },
      where: {
        createdAt: {
          gte: oneMonthAgo,
        },
      },
      orderBy: {
        _sum: {
          xpEarned: 'desc',
        },
      },
      take: limit,
    });

    const result = await Promise.all(
      leaderboard.map(async (entry, index) => {
        const profile = await this.prisma.userGamificationProfile.findUnique({
          where: { id: entry.userProfileId },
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

        return {
          rank: index + 1,
          userId: profile.userId,
          fullName: profile.user.fullName,
          avatarUrl: profile.user.avatarUrl,
          monthlyXp: entry._sum.xpEarned || 0,
          totalXp: profile.totalXp,
          level: profile.level,
        };
      }),
    );

    return result;
  }
}
