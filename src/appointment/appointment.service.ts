import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentService {
  constructor(private prisma: PrismaService) {}

  async create(teacherId: string, createDto: CreateAppointmentDto) {
    // Vérifier que le teacher a le bon rôle
    const teacher = await this.prisma.user.findUnique({
      where: { id: teacherId },
    });

    if (!teacher || !['LEVEL_TEACHER', 'COORDINATOR', 'SUPER_ADMIN'].includes(teacher.role)) {
      throw new ForbiddenException('Only teachers can create appointments');
    }

    // Vérifier que la date n'est pas dans le passé
    const scheduledDate = new Date(createDto.scheduledAt);
    if (scheduledDate < new Date()) {
      throw new BadRequestException('Cannot schedule appointment in the past');
    }

    return this.prisma.appointment.create({
      data: {
        teacherId,
        ...createDto,
        scheduledAt: scheduledDate,
      } as any,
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
    churchId?: string;
    teacherId?: string;
    studentId?: string;
    levelId?: string;
    status?: string;
    upcoming?: boolean;
  }) {
    const where: any = {};

    if (filters?.churchId) where.churchId = filters.churchId;
    if (filters?.teacherId) where.teacherId = filters.teacherId;
    if (filters?.studentId) where.studentId = filters.studentId;
    if (filters?.levelId) where.levelId = filters.levelId;
    if (filters?.status) where.status = filters.status;
    if (filters?.upcoming) {
      where.scheduledAt = { gte: new Date() };
      where.status = { in: ['SCHEDULED', 'CONFIRMED'] };
    }

    return this.prisma.appointment.findMany({
      where,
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
        level: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatarUrl: true,
          },
        },
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatarUrl: true,
          },
        },
        level: {
          select: {
            id: true,
            title: true,
          },
        },
        church: {
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
          },
        },
      },
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    return appointment;
  }

  async update(id: string, userId: string, updateDto: UpdateAppointmentDto) {
    const appointment = await this.findOne(id);

    // Vérifier que c'est le teacher ou l'étudiant
    if (appointment.teacherId !== userId && appointment.studentId !== userId) {
      throw new ForbiddenException('You can only update your own appointments');
    }

    return this.prisma.appointment.update({
      where: { id },
      data: updateDto as any,
    });
  }

  async remove(id: string, userId: string) {
    const appointment = await this.findOne(id);

    // Seul le teacher peut supprimer
    if (appointment.teacherId !== userId) {
      throw new ForbiddenException('Only the teacher can delete appointments');
    }

    return this.prisma.appointment.delete({
      where: { id },
    });
  }

  async cancel(id: string, userId: string, cancelReason: string) {
    return this.update(id, userId, {
      status: 'CANCELLED' as any,
      cancelReason,
    });
  }

  async confirm(id: string, studentId: string) {
    const appointment = await this.findOne(id);

    if (appointment.studentId !== studentId) {
      throw new ForbiddenException('Only the student can confirm the appointment');
    }

    return this.update(id, studentId, {
      status: 'CONFIRMED' as any,
    });
  }

  async complete(id: string, teacherId: string) {
    const appointment = await this.findOne(id);

    if (appointment.teacherId !== teacherId) {
      throw new ForbiddenException('Only the teacher can mark as completed');
    }

    return this.update(id, teacherId, {
      status: 'COMPLETED' as any,
    });
  }

  async getMyAppointments(userId: string, role: string) {
    if (role === 'LEVEL_TEACHER' || role === 'COORDINATOR' || role === 'SUPER_ADMIN') {
      return this.findAll({ teacherId: userId, upcoming: true });
    } else {
      return this.findAll({ studentId: userId, upcoming: true });
    }
  }
}
