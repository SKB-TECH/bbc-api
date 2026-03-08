import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';

@Injectable()
export class AnnouncementService {
  constructor(private prisma: PrismaService) {}

  async create(createAnnouncementDto: CreateAnnouncementDto) {
    return this.prisma.announcement.create({
      data: createAnnouncementDto as any,
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        author: {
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
    });
  }

  async findAll(churchId?: string, levelId?: string, type?: string) {
    return this.prisma.announcement.findMany({
      where: {
        ...(churchId && { churchId }),
        ...(levelId && { levelId }),
        ...(type && { type: type as any }),
        isPublished: true,
      },
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        author: {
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
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        author: {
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
    });

    if (!announcement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    return announcement;
  }

  async update(id: string, updateAnnouncementDto: UpdateAnnouncementDto) {
    await this.findOne(id);

    return this.prisma.announcement.update({
      where: { id },
      data: updateAnnouncementDto as any,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.announcement.delete({
      where: { id },
    });
  }

  async getRecent(churchId: string) {
    return this.prisma.announcement.findMany({
      where: {
        churchId,
        isPublished: true,
      },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 5,
    });
  }
}
