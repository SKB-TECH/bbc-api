import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { LessonService } from './lesson.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { CreateLessonVerseDto } from './dto/create-lesson-verse.dto';
import { CreateLessonResourceDto } from './dto/create-lesson-resource.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('Lessons')
@Controller('lessons')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Create a new lesson' })
  @ApiResponse({ status: 201, description: 'Lesson created successfully' })
  create(@Body() createLessonDto: CreateLessonDto) {
    return this.lessonService.create(createLessonDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all lessons' })
  @ApiQuery({ name: 'moduleId', required: false })
  @ApiResponse({ status: 200, description: 'List of lessons' })
  findAll(@Query('moduleId') moduleId?: string) {
    return this.lessonService.findAll(moduleId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get lesson by ID' })
  @ApiResponse({ status: 200, description: 'Lesson details' })
  @ApiResponse({ status: 404, description: 'Lesson not found' })
  findOne(@Param('id') id: string) {
    return this.lessonService.findOne(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Update lesson' })
  @ApiResponse({ status: 200, description: 'Lesson updated successfully' })
  update(@Param('id') id: string, @Body() updateLessonDto: UpdateLessonDto) {
    return this.lessonService.update(id, updateLessonDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Delete lesson' })
  @ApiResponse({ status: 200, description: 'Lesson deleted successfully' })
  remove(@Param('id') id: string) {
    return this.lessonService.remove(id);
  }

  @Post(':id/verses')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Add verse to lesson' })
  @ApiResponse({ status: 201, description: 'Verse added successfully' })
  addVerse(@Param('id') id: string, @Body() createVerseDto: CreateLessonVerseDto) {
    return this.lessonService.addVerse(id, createVerseDto);
  }

  @Post(':id/resources')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Add resource to lesson' })
  @ApiResponse({ status: 201, description: 'Resource added successfully' })
  addResource(@Param('id') id: string, @Body() createResourceDto: CreateLessonResourceDto) {
    return this.lessonService.addResource(id, createResourceDto);
  }

  @Delete('verses/:verseId')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Delete verse' })
  @ApiResponse({ status: 200, description: 'Verse deleted successfully' })
  removeVerse(@Param('verseId') verseId: string) {
    return this.lessonService.removeVerse(verseId);
  }

  @Delete('resources/:resourceId')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Delete resource' })
  @ApiResponse({ status: 200, description: 'Resource deleted successfully' })
  removeResource(@Param('resourceId') resourceId: string) {
    return this.lessonService.removeResource(resourceId);
  }
}
