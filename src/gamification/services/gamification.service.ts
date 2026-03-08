import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { XpService } from './xp.service';
import { StreakService } from './streak.service';
import { BadgesService } from './badges.service';
import { ChallengesService } from './challenges.service';
import { ReferralService } from './referral.service';
import { LeaderboardService } from './leaderboard.service';
import { ActivityEventType, StreakType } from '@prisma/client';

@Injectable()
export class GamificationService {
  constructor(
    private prisma: PrismaService,
    private xpService: XpService,
    private streakService: StreakService,
    private badgesService: BadgesService,
    private challengesService: ChallengesService,
    private referralService: ReferralService,
    private leaderboardService: LeaderboardService,
  ) {}

  async onModuleInit() {
    // Create default badges on initialization
    await this.badgesService.createDefaultBadges();
  }

  async getUserGamificationProfile(userId: string) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
      include: {
        badges: {
          include: { badgeRule: true },
        },
        streakHistory: true,
      },
    });

    if (!profile) {
      // Create default profile
      return this.prisma.userGamificationProfile.create({
        data: {
          userId,
          totalXp: 0,
          level: 1,
          xpForNextLevel: 100,
          referralCode: 'REF' + Math.random().toString(36).substring(2, 8).toUpperCase(),
        },
        include: {
          badges: true,
          streakHistory: true,
        },
      });
    }

    return profile;
  }

  async recordLessonCompletion(userId: string) {
    // Award XP
    await this.xpService.awardXp(userId, ActivityEventType.LESSON_COMPLETED);

    // Record activity
    await this.streakService.recordActivity(userId, StreakType.LESSONS_COMPLETED);

    // Evaluate badges
    await this.badgesService.evaluateAndAssignBadges(userId);
  }

  async recordQuizCompletion(userId: string, score: number) {
    if (score >= 60) {
      // Award XP
      await this.xpService.awardXp(userId, ActivityEventType.QUIZ_PASSED);

      // Record activity
      await this.streakService.recordActivity(userId, StreakType.QUIZZES_PASSED);

      // Evaluate badges
      await this.badgesService.evaluateAndAssignBadges(userId);
    }
  }

  async recordDailyLogin(userId: string) {
    const isDailyNew = await this.streakService.checkDailyLogin(userId);

    if (isDailyNew) {
      // Award XP
      await this.xpService.awardXp(userId, ActivityEventType.DAILY_LOGIN);

      // Record activity
      await this.streakService.recordActivity(userId, StreakType.DAILY_LOGIN);

      // Evaluate badges
      await this.badgesService.evaluateAndAssignBadges(userId);
    }
  }

  async recordVerseMemorization(userId: string) {
    // Award XP
    await this.xpService.awardXp(userId, ActivityEventType.VERSE_MEMORIZED);

    // Evaluate badges
    await this.badgesService.evaluateAndAssignBadges(userId);
  }

  async recordModuleCompletion(userId: string) {
    // Award XP
    await this.xpService.awardXp(userId, ActivityEventType.MODULE_COMPLETED);

    // Evaluate badges
    await this.badgesService.evaluateAndAssignBadges(userId);
  }

  async recordLevelCompletion(userId: string) {
    // Award XP
    await this.xpService.awardXp(userId, ActivityEventType.LEVEL_COMPLETED);

    // Evaluate badges
    await this.badgesService.evaluateAndAssignBadges(userId);
  }

  async recordChallengeCompletion(userId: string) {
    // Award XP
    await this.xpService.awardXp(userId, ActivityEventType.CHALLENGE_COMPLETED);

    // Update profile challenge count
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (profile) {
      await this.prisma.userGamificationProfile.update({
        where: { userId },
        data: {
          totalChallengesCompleted: profile.totalChallengesCompleted + 1,
        },
      });
    }

    // Evaluate badges
    await this.badgesService.evaluateAndAssignBadges(userId);
  }

  // Delegated methods to services
  getXpService() {
    return this.xpService;
  }

  getStreakService() {
    return this.streakService;
  }

  getBadgesService() {
    return this.badgesService;
  }

  getChallengesService() {
    return this.challengesService;
  }

  getReferralService() {
    return this.referralService;
  }

  getLeaderboardService() {
    return this.leaderboardService;
  }

  async cleanupExpiredData() {
    const expiredReferrals = await this.referralService.expireOldReferrals();
    const resetStreaks = await this.streakService.resetExpiredStreaks();

    return {
      expiredReferrals,
      resetStreaks,
    };
  }
}
