import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TeacherRemarkService } from './teacher-remark.service';
import { CreateTeacherRemarkDto } from './dto/create-teacher-remark.dto';
import { UpdateTeacherRemarkDto } from './dto/update-teacher-remark.dto';

@ApiTags('teacher-remarks')
@Controller('teacher-remarks')
export class TeacherRemarkController {
  constructor(private readonly teacherRemarkService: TeacherRemarkService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new teacher remark for a student' })
  create(@Request() req, @Body() createDto: CreateTeacherRemarkDto) {
    const teacherId = req.user?.sub || 'temp-teacher-id';
    return this.teacherRemarkService.create(teacherId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all remarks with filters' })
  @ApiQuery({ name: 'teacherId', required: false })
  @ApiQuery({ name: 'studentId', required: false })
  @ApiQuery({ name: 'levelId', required: false })
  @ApiQuery({ name: 'lessonId', required: false })
  findAll(
    @Query('teacherId') teacherId?: string,
    @Query('studentId') studentId?: string,
    @Query('levelId') levelId?: string,
    @Query('lessonId') lessonId?: string,
  ) {
    return this.teacherRemarkService.findAll({
      teacherId,
      studentId,
      levelId,
      lessonId,
    });
  }

  @Get('my-remarks')
  @ApiOperation({ summary: 'Get all remarks created by the current teacher' })
  getMyRemarks(@Request() req) {
    const teacherId = req.user?.sub || 'temp-teacher-id';
    return this.teacherRemarkService.getMyRemarks(teacherId);
  }

  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get all remarks for a specific student' })
  getStudentRemarks(@Param('studentId') studentId: string) {
    return this.teacherRemarkService.getStudentRemarks(studentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific remark by ID' })
  findOne(@Param('id') id: string) {
    return this.teacherRemarkService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a teacher remark' })
  update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: UpdateTeacherRemarkDto,
  ) {
    const teacherId = req.user?.sub || 'temp-teacher-id';
    return this.teacherRemarkService.update(id, teacherId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a teacher remark' })
  remove(@Param('id') id: string, @Request() req) {
    const teacherId = req.user?.sub || 'temp-teacher-id';
    return this.teacherRemarkService.remove(id, teacherId);
  }
}
