import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';

@Injectable()
export class ProgramService {
  constructor(private prisma: PrismaService) {}

  async create(createProgramDto: CreateProgramDto) {
    return this.prisma.program.create({
      data: createProgramDto,
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findAll(churchId?: string) {
    return this.prisma.program.findMany({
      where: churchId ? { churchId } : {},
      include: {
        church: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            levels: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const program = await this.prisma.program.findUnique({
      where: { id },
      include: {
        church: true,
        levels: {
          orderBy: {
            order: 'asc',
          },
          include: {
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
        },
      },
    });

    if (!program) {
      throw new NotFoundException(`Program with ID ${id} not found`);
    }

    return program;
  }

  async update(id: string, updateProgramDto: UpdateProgramDto) {
    await this.findOne(id);

    return this.prisma.program.update({
      where: { id },
      data: updateProgramDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.program.delete({
      where: { id },
    });
  }
}
