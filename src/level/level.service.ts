import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateLevelDto } from './dto/create-level.dto';
import { UpdateLevelDto } from './dto/update-level.dto';

@Injectable()
export class LevelService {
  constructor(private prisma: PrismaService) {}

  async create(createLevelDto: CreateLevelDto) {
    return this.prisma.level.create({
      data: createLevelDto,
      include: {
        program: {
          select: {
            id: true,
            title: true,
          },
        },
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(programId?: string) {
    return this.prisma.level.findMany({
      where: programId ? { programId } : {},
      include: {
        program: {
          select: {
            id: true,
            title: true,
          },
        },
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        _count: {
          select: {
            modules: true,
            enrollments: true,
          },
        },
      },
      orderBy: {
        order: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const level = await this.prisma.level.findUnique({
      where: { id },
      include: {
        program: true,
        teacher: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        modules: {
          orderBy: {
            order: 'asc',
          },
          include: {
            _count: {
              select: {
                lessons: true,
              },
            },
          },
        },
        _count: {
          select: {
            enrollments: true,
            certificates: true,
          },
        },
      },
    });

    if (!level) {
      throw new NotFoundException(`Level with ID ${id} not found`);
    }

    return level;
  }

  async update(id: string, updateLevelDto: UpdateLevelDto) {
    await this.findOne(id);

    return this.prisma.level.update({
      where: { id },
      data: updateLevelDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.level.delete({
      where: { id },
    });
  }
}
