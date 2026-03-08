import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateProgressDto } from './dto/create-progress.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { CompleteProgressDto } from './dto/complete-progress.dto';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createProgressDto: CreateProgressDto) {
    // Vérifier que l'enrollment appartient à l'utilisateur
    const enrollment = await this.prisma.levelEnrollment.findFirst({
      where: {
        id: createProgressDto.enrollmentId,
        userId,
      },
    });

    if (!enrollment) {
      throw new BadRequestException('Enrollment not found or does not belong to user');
    }

    // Vérifier si le progrès existe déjà
    const existingProgress = await this.prisma.lessonProgress.findFirst({
      where: {
        lessonId: createProgressDto.lessonId,
        enrollmentId: createProgressDto.enrollmentId,
      },
    });

    if (existingProgress) {
      throw new BadRequestException('Progress already exists for this lesson');
    }

    return this.prisma.lessonProgress.create({
      data: {
        ...createProgressDto,
        userId,
      } as any,
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        enrollment: {
          select: {
            id: true,
            level: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });
  }

  async findAll(userId?: string, enrollmentId?: string) {
    return this.prisma.lessonProgress.findMany({
      where: {
        ...(userId && {
          enrollment: {
            userId,
          },
        }),
        ...(enrollmentId && { enrollmentId }),
      },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            order: true,
          },
        },
        enrollment: {
          select: {
            id: true,
            user: {
              select: {
                id: true,
                fullName: true,
              },
            },
            level: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const progress = await this.prisma.lessonProgress.findUnique({
      where: { id },
      include: {
        lesson: {
          include: {
            module: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        enrollment: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
            level: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!progress) {
      throw new NotFoundException(`Progress with ID ${id} not found`);
    }

    return progress;
  }

  async update(id: string, updateProgressDto: UpdateProgressDto) {
    await this.findOne(id);

    return this.prisma.lessonProgress.update({
      where: { id },
      data: updateProgressDto as any,
    });
  }

  async complete(id: string, completeDto: CompleteProgressDto) {
    const progress = await this.findOne(id);

    if (progress.status === 'COMPLETED') {
      throw new BadRequestException('Lesson already completed');
    }

    // Calculer XP basé sur le score
    const baseXp = 50;
    const scoreBonus = completeDto.score ? Math.floor((completeDto.score / 100) * 50) : 0;
    const totalXp = baseXp + scoreBonus;

    return this.prisma.lessonProgress.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completionPercent: 100,
        score: completeDto.score,
        timeSpentSec: completeDto.timeSpentSec,
        xpEarned: totalXp,
        completedAt: new Date(),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.lessonProgress.delete({
      where: { id },
    });
  }

  async getMyProgress(userId: string, levelId?: string) {
    return this.prisma.lessonProgress.findMany({
      where: {
        enrollment: {
          userId,
          ...(levelId && { levelId }),
        },
      },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            order: true,
          },
        },
      },
      orderBy: {
        lesson: {
          order: 'asc',
        },
      },
    });
  }

  async getStats(userId: string) {
    const progresses = await this.prisma.lessonProgress.findMany({
      where: {
        enrollment: {
          userId,
        },
      },
    });

    const totalLessons = progresses.length;
    const completedLessons = progresses.filter((p) => p.status === 'COMPLETED').length;
    const inProgressLessons = progresses.filter((p) => p.status === 'IN_PROGRESS').length;
    const totalXp = progresses.reduce((sum, p) => sum + (p.xpEarned || 0), 0);
    const avgScore =
      progresses.filter((p) => p.score).length > 0
        ? progresses.reduce((sum, p) => sum + (p.score || 0), 0) /
          progresses.filter((p) => p.score).length
        : 0;

    return {
      totalLessons,
      completedLessons,
      inProgressLessons,
      completionRate: totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
      totalXp,
      averageScore: Math.round(avgScore * 100) / 100,
    };
  }
}
