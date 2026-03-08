import { Module } from '@nestjs/common';
import { TeacherRemarkService } from './teacher-remark.service';
import { TeacherRemarkController } from './teacher-remark.controller';
import { PrismaModule } from '@/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TeacherRemarkController],
  providers: [TeacherRemarkService],
  exports: [TeacherRemarkService],
})
export class TeacherRemarkModule {}
