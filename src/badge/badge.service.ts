import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateBadgeDto } from './dto/create-badge.dto';
import { UpdateBadgeDto } from './dto/update-badge.dto';
import { AssignBadgeDto } from './dto/assign-badge.dto';

@Injectable()
export class BadgeService {
  constructor(private prisma: PrismaService) {}

  async create(createBadgeDto: CreateBadgeDto) {
    return this.prisma.badge.create({
      data: createBadgeDto as any,
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findAll(churchId?: string, category?: string) {
    return this.prisma.badge.findMany({
      where: {
        ...(churchId && { churchId }),
        ...(category && { category: category as any }),
      },
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            users: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const badge = await this.prisma.badge.findUnique({
      where: { id },
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        users: {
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
    });

    if (!badge) {
      throw new NotFoundException(`Badge with ID ${id} not found`);
    }

    return badge;
  }

  async update(id: string, updateBadgeDto: UpdateBadgeDto) {
    await this.findOne(id);

    return this.prisma.badge.update({
      where: { id },
      data: updateBadgeDto as any,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.badge.delete({
      where: { id },
    });
  }

  async assignToUser(assignDto: AssignBadgeDto) {
    // Vérifier que le badge existe
    await this.findOne(assignDto.badgeId);

    // Vérifier que l'utilisateur n'a pas déjà ce badge
    const existingAssignment = await this.prisma.userBadge.findFirst({
      where: {
        userId: assignDto.userId,
        badgeId: assignDto.badgeId,
      },
    });

    if (existingAssignment) {
      throw new BadRequestException('User already has this badge');
    }

    return this.prisma.userBadge.create({
      data: {
        userId: assignDto.userId,
        badgeId: assignDto.badgeId,
      },
      include: {
        badge: true,
        user: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });
  }

  async getUserBadges(userId: string) {
    return this.prisma.userBadge.findMany({
      where: { userId },
      include: {
        badge: true,
      },
    });
  }

  async removeUserBadge(userId: string, badgeId: string) {
    const userBadge = await this.prisma.userBadge.findFirst({
      where: {
        userId,
        badgeId,
      },
    });

    if (!userBadge) {
      throw new NotFoundException('User badge not found');
    }

    return this.prisma.userBadge.delete({
      where: { id: userBadge.id },
    });
  }
}
