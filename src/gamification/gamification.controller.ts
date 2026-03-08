import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GamificationService } from './services/gamification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  GamificationProfileDto,
  LeaderboardEntryDto,
  ChallengeDto,
  UserChallengeProgressDto,
  CreateChallengeDto,
  UpdateChallengeDto,
  ReferralDto,
} from './dto/gamification.dto';

@ApiTags('Gamification')
@Controller('gamification')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GamificationController {
  constructor(private gamificationService: GamificationService) {}

  @Get('profile/me')
  @ApiOperation({ summary: 'Get current user gamification profile' })
  @ApiResponse({
    status: 200,
    description: 'User gamification profile',
    type: GamificationProfileDto,
  })
  async getUserProfile(@Request() req) {
    return this.gamificationService.getUserGamificationProfile(req.user.id);
  }

  @Get('leaderboard/global')
  @ApiOperation({ summary: 'Get global XP leaderboard' })
  @ApiResponse({
    status: 200,
    description: 'Global leaderboard entries',
    type: [LeaderboardEntryDto],
  })
  async getGlobalLeaderboard(
    @Query('limit') limit = 100,
    @Query('offset') offset = 0,
  ) {
    return this.gamificationService
      .getLeaderboardService()
      .getGlobalLeaderboard(limit, offset);
  }

  @Get('leaderboard/church/:churchId')
  @ApiOperation({ summary: 'Get church leaderboard' })
  @ApiResponse({
    status: 200,
    description: 'Church leaderboard entries',
    type: [LeaderboardEntryDto],
  })
  async getChurchLeaderboard(
    @Param('churchId') churchId: string,
    @Query('limit') limit = 50,
    @Query('offset') offset = 0,
  ) {
    return this.gamificationService
      .getLeaderboardService()
      .getChurchLeaderboard(churchId, limit, offset);
  }

  @Get('leaderboard/level/:levelId')
  @ApiOperation({ summary: 'Get level leaderboard' })
  @ApiResponse({
    status: 200,
    description: 'Level leaderboard entries',
    type: [LeaderboardEntryDto],
  })
  async getLevelLeaderboard(
    @Param('levelId') levelId: string,
    @Query('limit') limit = 50,
    @Query('offset') offset = 0,
  ) {
    return this.gamificationService
      .getLeaderboardService()
      .getLevelLeaderboard(levelId, limit, offset);
  }

  @Get('leaderboard/weekly')
  @ApiOperation({ summary: 'Get weekly leaderboard' })
  async getWeeklyLeaderboard(@Query('limit') limit = 50) {
    return this.gamificationService
      .getLeaderboardService()
      .getWeeklyLeaderboard(limit);
  }

  @Get('leaderboard/monthly')
  @ApiOperation({ summary: 'Get monthly leaderboard' })
  async getMonthlyLeaderboard(@Query('limit') limit = 50) {
    return this.gamificationService
      .getLeaderboardService()
      .getMonthlyLeaderboard(limit);
  }

  @Get('leaderboard/rank')
  @ApiOperation({ summary: 'Get user rank' })
  async getUserRank(@Request() req) {
    return this.gamificationService
      .getLeaderboardService()
      .getUserRank(req.user.id);
  }

  @Get('leaderboard/stats')
  @ApiOperation({ summary: 'Get leaderboard statistics' })
  async getLeaderboardStats() {
    return this.gamificationService
      .getLeaderboardService()
      .getLeaderboardStats();
  }

  @Get('badges')
  @ApiOperation({ summary: 'Get available badges' })
  async getBadges() {
    return this.gamificationService.getBadgesService().getAllBadgeRules();
  }

  @Get('challenges')
  @ApiOperation({ summary: 'Get all challenges' })
  @ApiResponse({
    status: 200,
    description: 'List of challenges',
    type: [ChallengeDto],
  })
  async getAllChallenges(
    @Query('isActive') isActive?: boolean,
  ) {
    return this.gamificationService
      .getChallengesService()
      .getAllChallenges(isActive);
  }

  @Get('challenges/:id')
  @ApiOperation({ summary: 'Get challenge by ID' })
  async getChallengeById(@Param('id') id: string) {
    return this.gamificationService
      .getChallengesService()
      .getChallengeById(id);
  }

  @Post('challenges')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create challenge' })
  async createChallenge(@Body() data: CreateChallengeDto) {
    return this.gamificationService
      .getChallengesService()
      .createChallenge(data);
  }

  @Put('challenges/:id')
  @ApiOperation({ summary: 'Update challenge' })
  async updateChallenge(
    @Param('id') id: string,
    @Body() data: UpdateChallengeDto,
  ) {
    return this.gamificationService
      .getChallengesService()
      .updateChallenge(id, data);
  }

  @Delete('challenges/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete challenge' })
  async deleteChallenge(@Param('id') id: string) {
    return this.gamificationService
      .getChallengesService()
      .deleteChallenge(id);
  }

  @Post('challenges/:id/accept')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Accept challenge' })
  async acceptChallenge(
    @Param('id') challengeId: string,
    @Request() req,
  ) {
    return this.gamificationService
      .getChallengesService()
      .acceptChallenge(req.user.id, challengeId);
  }

  @Get('challenges/me/active')
  @ApiOperation({ summary: 'Get user active challenges' })
  async getActiveChallenges(@Request() req) {
    return this.gamificationService
      .getChallengesService()
      .getActiveChallenges(req.user.id);
  }

  @Get('challenges/me/completed')
  @ApiOperation({ summary: 'Get user completed challenges' })
  async getCompletedChallenges(@Request() req) {
    return this.gamificationService
      .getChallengesService()
      .getCompletedChallenges(req.user.id);
  }

  @Get('challenges/:challengeId/leaderboard')
  @ApiOperation({ summary: 'Get challenge leaderboard' })
  async getChallengeLeaderboard(
    @Param('challengeId') challengeId: string,
    @Query('limit') limit = 50,
  ) {
    return this.gamificationService
      .getChallengesService()
      .getChallengeLeaderboard(challengeId, limit);
  }

  @Post('referrals/generate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Generate referral code' })
  @ApiResponse({
    status: 201,
    description: 'Referral code generated',
    type: ReferralDto,
  })
  async generateReferralCode(
    @Request() req,
    @Body() body: { expiryDays?: number },
  ) {
    return this.gamificationService
      .getReferralService()
      .generateReferralCode(req.user.id, body.expiryDays);
  }

  @Post('referrals/accept')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Accept referral code' })
  async acceptReferral(
    @Request() req,
    @Body() body: { referralCode: string },
  ) {
    return this.gamificationService
      .getReferralService()
      .acceptReferral(req.user.id, body.referralCode, this.gamificationService.getXpService());
  }

  @Get('referrals/me')
  @ApiOperation({ summary: 'Get user referrals' })
  async getUserReferrals(@Request() req) {
    return this.gamificationService
      .getReferralService()
      .getReferralsByUser(req.user.id);
  }

  @Get('referrals/me/stats')
  @ApiOperation({ summary: 'Get user referral statistics' })
  async getReferralStats(@Request() req) {
    return this.gamificationService
      .getReferralService()
      .getReferralStats(req.user.id);
  }

  @Get('referrals/top')
  @ApiOperation({ summary: 'Get top referrers' })
  async getTopReferrers(@Query('limit') limit = 10) {
    return this.gamificationService
      .getReferralService()
      .getTopReferrers(limit);
  }

  @Get('xp/stats')
  @ApiOperation({ summary: 'Get user XP statistics' })
  async getUserXpStats(@Request() req) {
    return this.gamificationService
      .getXpService()
      .getUserXpStats(req.user.id);
  }

  @Get('streaks/me')
  @ApiOperation({ summary: 'Get user streaks' })
  async getUserStreaks(@Request() req) {
    return this.gamificationService
      .getStreakService()
      .getUserStreaks(req.user.id);
  }

  @Post('internal/lesson-completed')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record lesson completion (internal)' })
  async recordLessonCompletion(@Body() body: { userId: string }) {
    return this.gamificationService.recordLessonCompletion(body.userId);
  }

  @Post('internal/quiz-completed')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record quiz completion (internal)' })
  async recordQuizCompletion(
    @Body() body: { userId: string; score: number },
  ) {
    return this.gamificationService.recordQuizCompletion(
      body.userId,
      body.score,
    );
  }

  @Post('internal/daily-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record daily login (internal)' })
  async recordDailyLogin(@Body() body: { userId: string }) {
    return this.gamificationService.recordDailyLogin(body.userId);
  }

  @Post('internal/cleanup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cleanup expired data (admin)' })
  async cleanupExpiredData() {
    return this.gamificationService.cleanupExpiredData();
  }
}
