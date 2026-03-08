import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { SubmitQuizAttemptDto } from './dto/submit-quiz-attempt.dto';

@Injectable()
export class QuizService {
  constructor(private prisma: PrismaService) {}

  async create(createQuizDto: CreateQuizDto) {
    return this.prisma.quiz.create({
      data: {
        ...createQuizDto,
        options: {
          create: createQuizDto.options,
        },
      } as any,
      include: {
        options: {
          orderBy: {
            order: 'asc',
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findAll(lessonId?: string) {
    return this.prisma.quiz.findMany({
      where: lessonId ? { lessonId } : {},
      include: {
        options: {
          orderBy: {
            order: 'asc',
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            attempts: true,
          },
        },
      },
      orderBy: {
        order: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: {
        options: {
          orderBy: {
            order: 'asc',
          },
        },
        lesson: {
          include: {
            module: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        _count: {
          select: {
            attempts: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${id} not found`);
    }

    return quiz;
  }

  async update(id: string, updateQuizDto: UpdateQuizDto) {
    await this.findOne(id);

    return this.prisma.quiz.update({
      where: { id },
      data: updateQuizDto as any,
      include: {
        options: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.quiz.delete({
      where: { id },
    });
  }

  async submitAttempt(userId: string, submitDto: SubmitQuizAttemptDto) {
    const quiz = await this.findOne(submitDto.quizId);

    // Vérifier les réponses correctes
    const correctOptions = quiz.options.filter((opt) => opt.isCorrect);
    const isCorrect =
      correctOptions.length === submitDto.selectedOptionIds.length &&
      correctOptions.every((opt) => submitDto.selectedOptionIds.includes(opt.id));

    // Calculer le score
    const score = isCorrect ? 100 : 0;

    // Créer la tentative
    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        quizId: submitDto.quizId,
        score,
        isCorrect,
        status: isCorrect ? 'GRADED' : 'SUBMITTED',
        submittedAt: new Date(),
        selectedOptions: {
          create: submitDto.selectedOptionIds.map((optionId) => ({
            optionId,
          })),
        },
      },
      include: {
        selectedOptions: {
          include: {
            option: true,
          },
        },
        quiz: {
          include: {
            options: true,
          },
        },
      },
    });

    return {
      attempt,
      isCorrect,
      correctOptions: correctOptions.map((opt) => opt.id),
    };
  }

  async getUserAttempts(userId: string, quizId?: string) {
    return this.prisma.quizAttempt.findMany({
      where: {
        userId,
        ...(quizId && { quizId }),
      },
      include: {
        quiz: {
          select: {
            id: true,
            question: true,
            type: true,
            points: true,
          },
        },
        selectedOptions: {
          include: {
            option: true,
          },
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
    });
  }
}
