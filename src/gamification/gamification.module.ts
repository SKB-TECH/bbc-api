import { Module, OnModuleInit } from '@nestjs/common';
import { GamificationService } from './services/gamification.service';
import { GamificationController } from './gamification.controller';
import { XpService } from './services/xp.service';
import { StreakService } from './services/streak.service';
import { BadgesService } from './services/badges.service';
import { ChallengesService } from './services/challenges.service';
import { ReferralService } from './services/referral.service';
import { LeaderboardService } from './services/leaderboard.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [GamificationController],
  providers: [
    GamificationService,
    XpService,
    StreakService,
    BadgesService,
    ChallengesService,
    ReferralService,
    LeaderboardService,
    PrismaService,
  ],
  exports: [
    GamificationService,
    XpService,
    StreakService,
    BadgesService,
    ChallengesService,
    ReferralService,
    LeaderboardService,
  ],
})
export class GamificationModule implements OnModuleInit {
  constructor(private gamificationService: GamificationService) {}

  async onModuleInit() {
    await this.gamificationService.onModuleInit();
  }
}
