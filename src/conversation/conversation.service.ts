import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@Injectable()
export class ConversationService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createDto: CreateConversationDto) {
    // Ajouter le créateur aux participants s'il n'est pas déjà inclus
    const participantIds = Array.from(new Set([userId, ...createDto.participantIds]));

    if (participantIds.length < 2) {
      throw new BadRequestException('A conversation must have at least 2 participants');
    }

    // Vérifier si une conversation existe déjà entre ces participants
    if (participantIds.length === 2) {
      const existingConversation = await this.findExistingConversation(participantIds);
      if (existingConversation) {
        return existingConversation;
      }
    }

    const conversation = await this.prisma.conversation.create({
      data: {
        churchId: createDto.churchId,
        participants: {
          create: participantIds.map((id) => ({
            userId: id,
          })),
        },
      },
      include: {
        participants: {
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
        },
      },
    });

    // Envoyer le message initial si fourni
    if (createDto.initialMessage) {
      await this.sendMessage(conversation.id, userId, {
        content: createDto.initialMessage,
      });
    }

    return conversation;
  }

  async findExistingConversation(participantIds: string[]) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        participants: {
          every: {
            userId: { in: participantIds },
          },
        },
      },
      include: {
        participants: true,
      },
    });

    // Trouver une conversation avec exactement ces participants
    return conversations.find(
      (conv) => 
        conv.participants.length === participantIds.length &&
        conv.participants.every((p) => participantIds.includes(p.userId))
    );
  }

  async findAll(userId: string) {
    return this.prisma.conversation.findMany({
      where: {
        participants: {
          some: {
            userId,
          },
        },
      },
      include: {
        participants: {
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
        },
        messages: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
          include: {
            sender: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
      },
      orderBy: {
        lastMessageAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        participants: {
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
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation with ID ${id} not found`);
    }

    // Vérifier que l'utilisateur est participant
    const isParticipant = conversation.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant of this conversation');
    }

    return conversation;
  }

  async getMessages(conversationId: string, userId: string, limit: number = 50, before?: string) {
    // Vérifier l'accès
    await this.findOne(conversationId, userId);

    const where: any = { conversationId };
    
    if (before) {
      where.createdAt = { lt: new Date(before) };
    }

    return this.prisma.conversationMessage.findMany({
      where,
      include: {
        sender: {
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

  async sendMessage(conversationId: string, userId: string, createMessageDto: CreateMessageDto) {
    // Vérifier l'accès
    await this.findOne(conversationId, userId);

    const message = await this.prisma.conversationMessage.create({
      data: {
        conversationId,
        senderId: userId,
        content: createMessageDto.content,
        attachmentUrl: createMessageDto.attachmentUrl,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Mettre à jour lastMessageAt
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  }

  async updateMessage(messageId: string, userId: string, updateDto: UpdateMessageDto) {
    const message = await this.prisma.conversationMessage.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.senderId !== userId) {
      throw new ForbiddenException('You can only edit your own messages');
    }

    return this.prisma.conversationMessage.update({
      where: { id: messageId },
      data: {
        content: updateDto.content,
        isEdited: true,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await this.prisma.conversationMessage.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.senderId !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    return this.prisma.conversationMessage.delete({
      where: { id: messageId },
    });
  }

  async markAsRead(conversationId: string, userId: string) {
    const participant = await this.prisma.conversationParticipant.findFirst({
      where: {
        conversationId,
        userId,
      },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    return this.prisma.conversationParticipant.update({
      where: { id: participant.id },
      data: { lastReadAt: new Date() },
    });
  }

  async getUnreadCount(userId: string) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        participants: {
          some: { userId },
        },
      },
      include: {
        participants: {
          where: { userId },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    let totalUnread = 0;
    for (const conv of conversations) {
      const participant = conv.participants[0];
      const lastMessage = conv.messages[0];
      
      if (lastMessage && participant.lastReadAt && lastMessage.createdAt > participant.lastReadAt) {
        const unreadCount = await this.prisma.conversationMessage.count({
          where: {
            conversationId: conv.id,
            createdAt: { gt: participant.lastReadAt },
            senderId: { not: userId },
          },
        });
        totalUnread += unreadCount;
      }
    }

    return { totalUnread };
  }
}
