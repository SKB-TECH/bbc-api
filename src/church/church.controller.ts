import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ChurchService } from './church.service';
import { CreateChurchDto } from './dto/create-church.dto';
import { UpdateChurchDto } from './dto/update-church.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('Churches')
@Controller('churches')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ChurchController {
  constructor(private readonly churchService: ChurchService) {}

  @Post()
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a new church' })
  @ApiResponse({ status: 201, description: 'Church created successfully' })
  create(@Body() createChurchDto: CreateChurchDto) {
    return this.churchService.create(createChurchDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all churches' })
  @ApiResponse({ status: 200, description: 'List of churches' })
  findAll() {
    return this.churchService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get church by ID' })
  @ApiResponse({ status: 200, description: 'Church details' })
  @ApiResponse({ status: 404, description: 'Church not found' })
  findOne(@Param('id') id: string) {
    return this.churchService.findOne(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Update church' })
  @ApiResponse({ status: 200, description: 'Church updated successfully' })
  update(@Param('id') id: string, @Body() updateChurchDto: UpdateChurchDto) {
    return this.churchService.update(id, updateChurchDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete church' })
  @ApiResponse({ status: 200, description: 'Church deleted successfully' })
  remove(@Param('id') id: string) {
    return this.churchService.remove(id);
  }
}
