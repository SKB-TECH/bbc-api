import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateChurchDto } from './dto/create-church.dto';
import { UpdateChurchDto } from './dto/update-church.dto';

@Injectable()
export class ChurchService {
  constructor(private prisma: PrismaService) {}

  async create(createChurchDto: CreateChurchDto) {
    return this.prisma.church.create({
      data: createChurchDto,
    });
  }

  async findAll() {
    return this.prisma.church.findMany({
      include: {
        _count: {
          select: {
            users: true,
            programs: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const church = await this.prisma.church.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
        programs: true,
        _count: {
          select: {
            users: true,
            programs: true,
            badges: true,
          },
        },
      },
    });

    if (!church) {
      throw new NotFoundException(`Church with ID ${id} not found`);
    }

    return church;
  }

  async update(id: string, updateChurchDto: UpdateChurchDto) {
    await this.findOne(id);

    return this.prisma.church.update({
      where: { id },
      data: updateChurchDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.church.delete({
      where: { id },
    });
  }
}
