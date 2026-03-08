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
import { ProgressService } from './progress.service';
import { CreateProgressDto } from './dto/create-progress.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { CompleteProgressDto } from './dto/complete-progress.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

@ApiTags('Progress')
@Controller('progress')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  @ApiOperation({ summary: 'Start lesson progress' })
  @ApiResponse({ status: 201, description: 'Progress created successfully' })
  create(@CurrentUser() user: any, @Body() createProgressDto: CreateProgressDto) {
    return this.progressService.create(user.id, createProgressDto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Get all progress records' })
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'enrollmentId', required: false })
  @ApiResponse({ status: 200, description: 'List of progress records' })
  findAll(@Query('userId') userId?: string, @Query('enrollmentId') enrollmentId?: string) {
    return this.progressService.findAll(userId, enrollmentId);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my progress' })
  @ApiQuery({ name: 'levelId', required: false })
  @ApiResponse({ status: 200, description: 'My progress records' })
  getMyProgress(@CurrentUser() user: any, @Query('levelId') levelId?: string) {
    return this.progressService.getMyProgress(user.id, levelId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get my progress statistics' })
  @ApiResponse({ status: 200, description: 'Progress statistics' })
  getStats(@CurrentUser() user: any) {
    return this.progressService.getStats(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get progress by ID' })
  @ApiResponse({ status: 200, description: 'Progress details' })
  @ApiResponse({ status: 404, description: 'Progress not found' })
  findOne(@Param('id') id: string) {
    return this.progressService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update progress' })
  @ApiResponse({ status: 200, description: 'Progress updated successfully' })
  update(@Param('id') id: string, @Body() updateProgressDto: UpdateProgressDto) {
    return this.progressService.update(id, updateProgressDto);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Complete lesson' })
  @ApiResponse({ status: 200, description: 'Lesson completed successfully' })
  complete(@Param('id') id: string, @Body() completeDto: CompleteProgressDto) {
    return this.progressService.complete(id, completeDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Delete progress' })
  @ApiResponse({ status: 200, description: 'Progress deleted successfully' })
  remove(@Param('id') id: string) {
    return this.progressService.remove(id);
  }
}
