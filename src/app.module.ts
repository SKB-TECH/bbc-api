import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ChurchModule } from './church/church.module';
import { ProgramModule } from './program/program.module';
import { LevelModule } from './level/level.module';
import { BbcModuleModule } from './module/module.module';
import { EnrollmentModule } from './enrollment/enrollment.module';
import { LessonModule } from './lesson/lesson.module';
import { QuizModule } from './quiz/quiz.module';
import { UserModule } from './user/user.module';
import { ProgressModule } from './progress/progress.module';
import { BadgeModule } from './badge/badge.module';
import { CertificateModule } from './certificate/certificate.module';
import { AnnouncementModule } from './announcement/announcement.module';
import { TeacherRemarkModule } from './teacher-remark/teacher-remark.module';
import { AppointmentModule } from './appointment/appointment.module';
import { LevelChatModule } from './level-chat/level-chat.module';
import { ConversationModule } from './conversation/conversation.module';
import { GamificationModule } from './gamification/gamification.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    ChurchModule,
    ProgramModule,
    LevelModule,
    BbcModuleModule,
    EnrollmentModule,
    LessonModule,
    QuizModule,
    UserModule,
    ProgressModule,
    BadgeModule,
    CertificateModule,
    AnnouncementModule,
    TeacherRemarkModule,
    AppointmentModule,
    LevelChatModule,
    ConversationModule,
    GamificationModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
