import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BadgesService {
  constructor(private prisma: PrismaService) {}

  async createBadgeRule(
    code: string,
    name: string,
    description: string,
    condition: string,
    conditionValue: number,
    iconUrl?: string,
  ) {
    return this.prisma.badgeRule.create({
      data: {
        code,
        name,
        description,
        condition,
        conditionValue,
        iconUrl,
      },
    });
  }

  async getAllBadgeRules() {
    return this.prisma.badgeRule.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async evaluateAndAssignBadges(userId: string): Promise<string[]> {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
      include: { badges: true },
    });

    if (!profile) {
      return [];
    }

    const badgeRules = await this.getAllBadgeRules();
    const newBadges: string[] = [];

    for (const rule of badgeRules) {
      const hasEarned = profile.badges.some(
        (b) => b.badgeRuleId === rule.id,
      );

      if (hasEarned) {
        continue;
      }

      let qualifies = false;

      switch (rule.condition) {
        case 'xp_threshold':
          qualifies = profile.totalXp >= rule.conditionValue;
          break;
        case 'level':
          qualifies = profile.level >= rule.conditionValue;
          break;
        case 'streak':
          qualifies = profile.currentStreak >= rule.conditionValue;
          break;
        case 'longest_streak':
          qualifies = profile.longestStreak >= rule.conditionValue;
          break;
        case 'challenges_completed':
          qualifies = profile.totalChallengesCompleted >= rule.conditionValue;
          break;
      }

      if (qualifies) {
        await this.prisma.userBadgeGamification.create({
          data: {
            userProfileId: profile.id,
            badgeRuleId: rule.id,
          },
        });
        newBadges.push(rule.id);
      }
    }

    return newBadges;
  }

  async getUserBadges(userId: string) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return [];
    }

    return this.prisma.userBadgeGamification.findMany({
      where: { userProfileId: profile.id },
      include: {
        badgeRule: true,
      },
      orderBy: { unlockedAt: 'desc' },
    });
  }

  async createDefaultBadges() {
    const defaultBadges = [
      {
        code: 'FIRST_STEP',
        name: 'First Step',
        description: 'Complete your first lesson',
        condition: 'xp_threshold',
        conditionValue: 10,
      },
      {
        code: 'LEARNER',
        name: 'Learner',
        description: 'Reach level 5',
        condition: 'level',
        conditionValue: 5,
      },
      {
        code: 'DEDICATED',
        name: 'Dedicated',
        description: 'Maintain a 7-day streak',
        condition: 'streak',
        conditionValue: 7,
      },
      {
        code: 'POWERHOUSE',
        name: 'Powerhouse',
        description: 'Earn 500 XP',
        condition: 'xp_threshold',
        conditionValue: 500,
      },
      {
        code: 'UNSTOPPABLE',
        name: 'Unstoppable',
        description: 'Achieve 30-day streak',
        condition: 'longest_streak',
        conditionValue: 30,
      },
      {
        code: 'CHAMPION',
        name: 'Champion',
        description: 'Reach level 10',
        condition: 'level',
        conditionValue: 10,
      },
      {
        code: 'CHALLENGE_MASTER',
        name: 'Challenge Master',
        description: 'Complete 10 challenges',
        condition: 'challenges_completed',
        conditionValue: 10,
      },
    ];

    for (const badge of defaultBadges) {
      await this.prisma.badgeRule.upsert({
        where: { code: badge.code },
        update: {},
        create: {
          ...badge,
          iconUrl: null,
        },
      });
    }
  }

  async getBadgeStats() {
    const totalBadges = await this.prisma.badgeRule.count({
      where: { isActive: true },
    });

    const mostEarned = await this.prisma.userBadgeGamification.groupBy({
      by: ['badgeRuleId'],
      _count: true,
      orderBy: {
        _count: {
          badgeRuleId: 'desc',
        },
      },
      take: 5,
    });

    return {
      totalBadges,
      mostEarned,
    };
  }
}
