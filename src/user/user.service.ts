import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findAll(churchId?: string, role?: string) {
    return this.prisma.user.findMany({
      where: {
        ...(churchId && { churchId }),
        ...(role && { role: role as any }),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        gender: true,
        role: true,
        avatarUrl: true,
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
            lessonProgresses: true,
            badges: true,
            certificates: true,
          },
        },
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        gender: true,
        role: true,
        avatarUrl: true,
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        enrollments: {
          include: {
            level: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        lessonProgresses: {
          where: {
            status: 'COMPLETED',
          },
          select: {
            id: true,
            lesson: {
              select: {
                id: true,
                title: true,
              },
            },
            completedAt: true,
          },
        },
        badges: {
          include: {
            badge: true,
          },
        },
        certificates: {
          include: {
            level: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        _count: {
          select: {
            quizAttempts: true,
            lessonNotes: true,
            teacherRemarksOnMe: true,
          },
        },
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    await this.findOne(id);

    // Vérifier si l'email est déjà utilisé
    if (updateUserDto.email) {
      const existingUser = await this.prisma.user.findFirst({
        where: {
          email: updateUserDto.email,
          NOT: { id },
        },
      });

      if (existingUser) {
        throw new BadRequestException('Email already exists');
      }
    }

    return this.prisma.user.update({
      where: { id },
      data: updateUserDto as any,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.user.delete({
      where: { id },
    });
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Vérifier l'ancien mot de passe
    const isPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, user.passwordHash);

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashedPassword },
    });

    return { message: 'Password changed successfully' };
  }

  async getProfile(userId: string) {
    return this.findOne(userId);
  }

  async updateProfile(userId: string, updateUserDto: UpdateUserDto) {
    // Les utilisateurs normaux ne peuvent pas changer leur rôle
    const { role, ...allowedUpdates } = updateUserDto;
    return this.update(userId, allowedUpdates);
  }
}
