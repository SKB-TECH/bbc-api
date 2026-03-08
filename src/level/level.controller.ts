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
import { LevelService } from './level.service';
import { CreateLevelDto } from './dto/create-level.dto';
import { UpdateLevelDto } from './dto/update-level.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('Levels')
@Controller('levels')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class LevelController {
  constructor(private readonly levelService: LevelService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Create a new level' })
  @ApiResponse({ status: 201, description: 'Level created successfully' })
  create(@Body() createLevelDto: CreateLevelDto) {
    return this.levelService.create(createLevelDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all levels' })
  @ApiQuery({ name: 'programId', required: false })
  @ApiResponse({ status: 200, description: 'List of levels' })
  findAll(@Query('programId') programId?: string) {
    return this.levelService.findAll(programId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get level by ID' })
  @ApiResponse({ status: 200, description: 'Level details' })
  @ApiResponse({ status: 404, description: 'Level not found' })
  findOne(@Param('id') id: string) {
    return this.levelService.findOne(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Update level' })
  @ApiResponse({ status: 200, description: 'Level updated successfully' })
  update(@Param('id') id: string, @Body() updateLevelDto: UpdateLevelDto) {
    return this.levelService.update(id, updateLevelDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Delete level' })
  @ApiResponse({ status: 200, description: 'Level deleted successfully' })
  remove(@Param('id') id: string) {
    return this.levelService.remove(id);
  }
}
