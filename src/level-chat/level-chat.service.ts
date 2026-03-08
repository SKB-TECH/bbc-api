import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateLevelChatMessageDto } from './dto/create-level-chat-message.dto';
import { UpdateLevelChatMessageDto } from './dto/update-level-chat-message.dto';

@Injectable()
export class LevelChatService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createDto: CreateLevelChatMessageDto) {
    // Vérifier que l'utilisateur est inscrit dans ce niveau
    const enrollment = await this.prisma.levelEnrollment.findFirst({
      where: {
        userId,
        levelId: createDto.levelId,
        status: 'ACTIVE',
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('You must be enrolled in this level to send messages');
    }

    return this.prisma.levelChatMessage.create({
      data: {
        userId,
        levelId: createDto.levelId,
        content: createDto.content,
        attachmentUrl: createDto.attachmentUrl,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            role: true,
          },
        },
      },
    });
  }

  async findAll(levelId: string, limit: number = 50, before?: string) {
    const where: any = { levelId };
    
    if (before) {
      where.createdAt = { lt: new Date(before) };
    }

    return this.prisma.levelChatMessage.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async findOne(id: string) {
    const message = await this.prisma.levelChatMessage.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            role: true,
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

    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }

    return message;
  }

  async update(id: string, userId: string, updateDto: UpdateLevelChatMessageDto) {
    const message = await this.findOne(id);

    // Vérifier que c'est l'auteur
    if (message.userId !== userId) {
      throw new ForbiddenException('You can only edit your own messages');
    }

    return this.prisma.levelChatMessage.update({
      where: { id },
      data: {
        content: updateDto.content,
        isEdited: true,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const message = await this.findOne(id);

    // Seul l'auteur ou un enseignant/admin peut supprimer
    const canDelete = 
      message.userId === userId || 
      ['LEVEL_TEACHER', 'COORDINATOR', 'SUPER_ADMIN'].includes(userRole);

    if (!canDelete) {
      throw new ForbiddenException('You cannot delete this message');
    }

    return this.prisma.levelChatMessage.delete({
      where: { id },
    });
  }

  async getLevelMessages(levelId: string, userId: string) {
    // Vérifier que l'utilisateur a accès à ce niveau
    const enrollment = await this.prisma.levelEnrollment.findFirst({
      where: {
        userId,
        levelId,
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('You do not have access to this level chat');
    }

    return this.findAll(levelId);
  }
}
