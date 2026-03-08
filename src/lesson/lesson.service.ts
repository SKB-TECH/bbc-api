import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { CreateLessonVerseDto } from './dto/create-lesson-verse.dto';
import { CreateLessonResourceDto } from './dto/create-lesson-resource.dto';

@Injectable()
export class LessonService {
  constructor(private prisma: PrismaService) {}

  async create(createLessonDto: CreateLessonDto) {
    return this.prisma.lesson.create({
      data: createLessonDto,
      include: {
        module: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findAll(moduleId?: string) {
    return this.prisma.lesson.findMany({
      where: moduleId ? { moduleId } : {},
      include: {
        module: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            verses: true,
            resources: true,
            quizzes: true,
          },
        },
      },
      orderBy: {
        order: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            level: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        verses: {
          orderBy: {
            order: 'asc',
          },
        },
        resources: {
          orderBy: {
            order: 'asc',
          },
        },
        quizzes: {
          orderBy: {
            order: 'asc',
          },
          include: {
            options: true,
          },
        },
        _count: {
          select: {
            progresses: true,
          },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException(`Lesson with ID ${id} not found`);
    }

    return lesson;
  }

  async update(id: string, updateLessonDto: UpdateLessonDto) {
    await this.findOne(id);

    return this.prisma.lesson.update({
      where: { id },
      data: updateLessonDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.lesson.delete({
      where: { id },
    });
  }

  async addVerse(lessonId: string, createVerseDto: CreateLessonVerseDto) {
    await this.findOne(lessonId);

    return this.prisma.lessonVerse.create({
      data: {
        lessonId,
        ...createVerseDto,
      },
    });
  }

  async addResource(lessonId: string, createResourceDto: CreateLessonResourceDto) {
    await this.findOne(lessonId);

    return this.prisma.lessonResource.create({
      data: {
        lessonId,
        ...createResourceDto,
      } as any,
    });
  }

  async removeVerse(verseId: string) {
    return this.prisma.lessonVerse.delete({
      where: { id: verseId },
    });
  }

  async removeResource(resourceId: string) {
    return this.prisma.lessonResource.delete({
      where: { id: resourceId },
    });
  }
}
