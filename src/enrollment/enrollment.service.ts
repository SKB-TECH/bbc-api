import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';

@Injectable()
export class EnrollmentService {
  constructor(private prisma: PrismaService) {}

  async create(createEnrollmentDto: CreateEnrollmentDto) {
    // Check if enrollment already exists
    const existing = await this.prisma.levelEnrollment.findUnique({
      where: {
        userId_levelId: {
          userId: createEnrollmentDto.userId,
          levelId: createEnrollmentDto.levelId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('User is already enrolled in this level');
    }

    return this.prisma.levelEnrollment.create({
      data: {
        ...createEnrollmentDto,
        enrolledAt: new Date(),
      },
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
            code: true,
          },
        },
        assignedTeacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(userId?: string, levelId?: string) {
    return this.prisma.levelEnrollment.findMany({
      where: {
        ...(userId && { userId }),
        ...(levelId && { levelId }),
      },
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
            code: true,
          },
        },
        assignedTeacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const enrollment = await this.prisma.levelEnrollment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        level: {
          include: {
            modules: {
              include: {
                lessons: true,
              },
            },
          },
        },
        assignedTeacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        progresses: {
          include: {
            lesson: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException(`Enrollment with ID ${id} not found`);
    }

    return enrollment;
  }

  async update(id: string, updateEnrollmentDto: UpdateEnrollmentDto) {
    await this.findOne(id);

    return this.prisma.levelEnrollment.update({
      where: { id },
      data: updateEnrollmentDto as any,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.levelEnrollment.delete({
      where: { id },
    });
  }

  async getMyEnrollments(userId: string) {
    return this.findAll(userId);
  }
}
