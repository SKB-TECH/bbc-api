import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';

@Injectable()
export class CertificateService {
  constructor(private prisma: PrismaService) {}

  async create(createCertificateDto: CreateCertificateDto) {
    // Vérifier que l'utilisateur a complété tous les modules du niveau
    const level = await this.prisma.level.findUnique({
      where: { id: createCertificateDto.levelId },
      include: {
        modules: {
          include: {
            lessons: true,
          },
        },
      },
    });

    if (!level) {
      throw new NotFoundException('Level not found');
    }

    // Vérifier l'enrollment
    const enrollment = await this.prisma.levelEnrollment.findFirst({
      where: {
        userId: createCertificateDto.userId,
        levelId: createCertificateDto.levelId,
      },
    });

    if (!enrollment) {
      throw new BadRequestException('User is not enrolled in this level');
    }

    // Vérifier si le certificat existe déjà
    const existingCertificate = await this.prisma.certificate.findFirst({
      where: {
        userId: createCertificateDto.userId,
        levelId: createCertificateDto.levelId,
      },
    });

    if (existingCertificate) {
      throw new BadRequestException('Certificate already exists for this level');
    }

    // Générer un numéro de certificat
    const certificateNo = `CERT-${Date.now()}-${createCertificateDto.userId.slice(0, 8)}`;

    return this.prisma.certificate.create({
      data: {
        ...createCertificateDto,
        certificateNo,
      } as any,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        level: {
          select: {
            id: true,
            title: true,
            program: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });
  }

  async findAll(userId?: string, levelId?: string) {
    return this.prisma.certificate.findMany({
      where: {
        ...(userId && { userId }),
        ...(levelId && { levelId }),
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        level: {
          select: {
            id: true,
            title: true,
            program: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
      orderBy: {
        issuedAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const certificate = await this.prisma.certificate.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            church: {
              select: {
                id: true,
                name: true,
                city: true,
              },
            },
          },
        },
        level: {
          include: {
            program: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!certificate) {
      throw new NotFoundException(`Certificate with ID ${id} not found`);
    }

    return certificate;
  }

  async findByCertificateNo(certificateNo: string) {
    const certificate = await this.prisma.certificate.findUnique({
      where: { certificateNo },
      include: {
        user: {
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

    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }

    return certificate;
  }

  async update(id: string, updateCertificateDto: UpdateCertificateDto) {
    await this.findOne(id);

    return this.prisma.certificate.update({
      where: { id },
      data: updateCertificateDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.certificate.delete({
      where: { id },
    });
  }

  async getMyCertificates(userId: string) {
    return this.findAll(userId);
  }
}
