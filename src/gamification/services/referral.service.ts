import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReferralService {
  constructor(private prisma: PrismaService) {}

  async generateReferralCode(userId: string, expiryDays: number = 30) {
    const profile = await this.prisma.userGamificationProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('User gamification profile not found');
    }

    // Generate unique code
    let code: string;
    let isUnique = false;

    while (!isUnique) {
      code = 'REF' + Math.random().toString(36).substring(2, 8).toUpperCase();
      const existing = await this.prisma.referral.findUnique({
        where: { referralCode: code },
      });
      isUnique = !existing;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    return this.prisma.referral.create({
      data: {
        referrerId: userId,
        referralCode: code,
        status: 'PENDING',
        expiresAt,
        xpReward: 50,
      },
    });
  }

  async acceptReferral(userId: string, referralCode: string, xpService: any) {
    // Find referral
    const referral = await this.prisma.referral.findUnique({
      where: { referralCode },
    });

    if (!referral) {
      throw new NotFoundException('Referral code not found');
    }

    if (referral.status !== 'PENDING') {
      throw new BadRequestException('Referral has already been used');
    }

    if (referral.expiresAt && referral.expiresAt < new Date()) {
      throw new BadRequestException('Referral code has expired');
    }

    if (referral.referrerId === userId) {
      throw new BadRequestException('Cannot accept your own referral code');
    }

    // Update referral
    await this.prisma.referral.update({
      where: { id: referral.id },
      data: {
        referredUserId: userId,
        status: 'ACCEPTED',
        acceptedAt: new Date(),
      },
    });

    // Award XP to referrer
    await xpService.awardXp(referral.referrerId, 'REFERRAL_ACCEPTED');

    // Increment referral count
    const referrerProfile =
      await this.prisma.userGamificationProfile.findUnique({
        where: { userId: referral.referrerId },
      });

    if (referrerProfile) {
      await this.prisma.userGamificationProfile.update({
        where: { userId: referral.referrerId },
        data: {
          referredCount: referrerProfile.referredCount + 1,
        },
      });
    }

    return referral;
  }

  async getReferralsByUser(userId: string) {
    return this.prisma.referral.findMany({
      where: { referrerId: userId },
      include: {
        referredUser: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReferralStats(userId: string) {
    const referrals = await this.getReferralsByUser(userId);
    const accepted = referrals.filter((r) => r.status === 'ACCEPTED');

    return {
      totalGenerated: referrals.length,
      totalAccepted: accepted.length,
      totalXpEarned: accepted.length * 50,
      referrals,
    };
  }

  async expireOldReferrals(): Promise<number> {
    const result = await this.prisma.referral.updateMany({
      where: {
        status: 'PENDING',
        expiresAt: {
          lt: new Date(),
        },
      },
      data: {
        status: 'EXPIRED',
      },
    });

    return result.count;
  }

  async getTopReferrers(limit: number = 10) {
    return this.prisma.userGamificationProfile.findMany({
      take: limit,
      orderBy: { referredCount: 'desc' },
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
        referredCount: {
          gt: 0,
        },
      },
    });
  }
}
