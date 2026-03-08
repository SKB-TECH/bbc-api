import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateChallengeDto, UpdateChallengeDto } from '../dto/gamification.dto';

@Injectable()
export class ChallengesService {
  constructor(private prisma: PrismaService) {}

  async createChallenge(data: CreateChallengeDto) {
    return this.prisma.challenge.create({
      data: {
        ...data,
        isActive: true,
      },
    });
  }

  async getAllChallenges(isActive?: boolean) {
    return this.prisma.challenge.findMany({
      where: isActive !== undefined ? { isActive } : {},
      include: {
        _count: {
          select: { userProgress: true },
        },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async getChallengeById(id: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
      include: {
        _count: {
          select: { userProgress: true },
        },
      },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    return challenge;
  }

  async updateChallenge(id: string, data: UpdateChallengeDto) {
    const challenge = await this.getChallengeById(id);

    return this.prisma.challenge.update({
      where: { id },
      data,
    });
  }

  async deleteChallenge(id: string) {
    await this.getChallengeById(id);
    return this.prisma.challenge.delete({
      where: { id },
    });
  }

  async acceptChallenge(userId: string, challengeId: string) {
    const challenge = await this.getChallengeById(challengeId);

    if (!challenge.isActive) {
      throw new BadRequestException('Challenge is not active');
    }

    if (challenge.endDate < new Date()) {
      throw new BadRequestException('Challenge has ended');
    }

    // Check if already accepted
    const existing = await this.prisma.userChallengeProgress.findUnique({
      where: {
        userProfileId_challengeId: {
          userProfileId: (
            await this.prisma.userGamificationProfile.findUnique({
              where: { userId },
            })
          )?.id,
          challengeId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('User already accepted this challenge');
    }

    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    return this.prisma.userChallengeProgress.create({
      data: {
        userProfileId: profile.id,
        challengeId,
        progress: 0,
        isCompleted: false,
      },
    });
  }

  async updateProgress(
    userId: string,
    challengeId: string,
    progressDelta: number,
  ) {
    const challenge = await this.getChallengeById(challengeId);
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    const progress = await this.prisma.userChallengeProgress.findUnique({
      where: {
        userProfileId_challengeId: {
          userProfileId: profile.id,
          challengeId,
        },
      },
    });

    if (!progress) {
      throw new NotFoundException('User has not accepted this challenge');
    }

    const newProgress = progress.progress + progressDelta;
    const isCompleted = newProgress >= 100;

    return this.prisma.userChallengeProgress.update({
      where: { id: progress.id },
      data: {
        progress: Math.min(newProgress, 100),
        isCompleted,
        completedAt: isCompleted && !progress.isCompleted ? new Date() : null,
      },
    });
  }

  async getUserChallenges(userId: string) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return [];
    }

    return this.prisma.userChallengeProgress.findMany({
      where: { userProfileId: profile.id },
      include: {
        challenge: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getActiveChallenges(userId: string) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return [];
    }

    return this.prisma.userChallengeProgress.findMany({
      where: {
        userProfileId: profile.id,
        isCompleted: false,
      },
      include: {
        challenge: true,
      },
    });
  }

  async getCompletedChallenges(userId: string) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return [];
    }

    return this.prisma.userChallengeProgress.findMany({
      where: {
        userProfileId: profile.id,
        isCompleted: true,
      },
      include: {
        challenge: true,
      },
      orderBy: { completedAt: 'desc' },
    });
  }

  async getChallengeLeaderboard(challengeId: string, limit: number = 50) {
    return this.prisma.userChallengeProgress.findMany({
      where: {
        challengeId,
        isCompleted: true,
      },
      include: {
        userProfile: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
      orderBy: { completedAt: 'asc' },
      take: limit,
    });
  }
}
