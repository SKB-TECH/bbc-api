import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';

@Injectable()
export class ModuleService {
  constructor(private prisma: PrismaService) {}

  async create(createModuleDto: CreateModuleDto) {
    return this.prisma.bbcModule.create({
      data: createModuleDto,
      include: {
        level: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findAll(levelId?: string) {
    return this.prisma.bbcModule.findMany({
      where: levelId ? { levelId } : {},
      include: {
        level: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            lessons: true,
          },
        },
      },
      orderBy: {
        order: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const module = await this.prisma.bbcModule.findUnique({
      where: { id },
      include: {
        level: true,
        lessons: {
          orderBy: {
            order: 'asc',
          },
          include: {
            _count: {
              select: {
                quizzes: true,
                verses: true,
              },
            },
          },
        },
      },
    });

    if (!module) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }

    return module;
  }

  async update(id: string, updateModuleDto: UpdateModuleDto) {
    await this.findOne(id);

    return this.prisma.bbcModule.update({
      where: { id },
      data: updateModuleDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.bbcModule.delete({
      where: { id },
    });
  }
}
