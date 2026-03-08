import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateTeacherRemarkDto } from './dto/create-teacher-remark.dto';
import { UpdateTeacherRemarkDto } from './dto/update-teacher-remark.dto';

@Injectable()
export class TeacherRemarkService {
  constructor(private prisma: PrismaService) {}

  async create(teacherId: string, createDto: CreateTeacherRemarkDto) {
    // Vérifier que l'enseignant a le bon rôle
    const teacher = await this.prisma.user.findUnique({
      where: { id: teacherId },
    });

    if (!teacher || !['LEVEL_TEACHER', 'COORDINATOR', 'SUPER_ADMIN'].includes(teacher.role)) {
      throw new ForbiddenException('Only teachers and coordinators can create remarks');
    }

    return this.prisma.teacherFollowUpRemark.create({
      data: {
        teacherId,
        ...createDto,
      } as any,
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        level: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findAll(filters?: {
    teacherId?: string;
    studentId?: string;
    levelId?: string;
    lessonId?: string;
  }) {
    return this.prisma.teacherFollowUpRemark.findMany({
      where: {
        ...(filters?.teacherId && { teacherId: filters.teacherId }),
        ...(filters?.studentId && { studentId: filters.studentId }),
        ...(filters?.levelId && { levelId: filters.levelId }),
        ...(filters?.lessonId && { lessonId: filters.lessonId }),
      },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
        student: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        level: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const remark = await this.prisma.teacherFollowUpRemark.findUnique({
      where: { id },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
          },
        },
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        level: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!remark) {
      throw new NotFoundException(`Remark with ID ${id} not found`);
    }

    return remark;
  }

  async update(id: string, teacherId: string, updateDto: UpdateTeacherRemarkDto) {
    const remark = await this.findOne(id);

    // Vérifier que c'est le même enseignant
    if (remark.teacherId !== teacherId) {
      throw new ForbiddenException('You can only update your own remarks');
    }

    return this.prisma.teacherFollowUpRemark.update({
      where: { id },
      data: updateDto as any,
    });
  }

  async remove(id: string, teacherId: string) {
    const remark = await this.findOne(id);

    if (remark.teacherId !== teacherId) {
      throw new ForbiddenException('You can only delete your own remarks');
    }

    return this.prisma.teacherFollowUpRemark.delete({
      where: { id },
    });
  }

  async getStudentRemarks(studentId: string) {
    return this.findAll({ studentId });
  }

  async getMyRemarks(teacherId: string) {
    return this.findAll({ teacherId });
  }
}
