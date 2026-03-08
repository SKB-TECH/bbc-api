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
import { BadgeService } from './badge.service';
import { CreateBadgeDto } from './dto/create-badge.dto';
import { UpdateBadgeDto } from './dto/update-badge.dto';
import { AssignBadgeDto } from './dto/assign-badge.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

@ApiTags('Badges')
@Controller('badges')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BadgeController {
  constructor(private readonly badgeService: BadgeService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Create a new badge' })
  @ApiResponse({ status: 201, description: 'Badge created successfully' })
  create(@Body() createBadgeDto: CreateBadgeDto) {
    return this.badgeService.create(createBadgeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all badges' })
  @ApiQuery({ name: 'churchId', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiResponse({ status: 200, description: 'List of badges' })
  findAll(@Query('churchId') churchId?: string, @Query('category') category?: string) {
    return this.badgeService.findAll(churchId, category);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my badges' })
  @ApiResponse({ status: 200, description: 'My badges' })
  getMyBadges(@CurrentUser() user: any) {
    return this.badgeService.getUserBadges(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get badge by ID' })
  @ApiResponse({ status: 200, description: 'Badge details' })
  @ApiResponse({ status: 404, description: 'Badge not found' })
  findOne(@Param('id') id: string) {
    return this.badgeService.findOne(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Update badge' })
  @ApiResponse({ status: 200, description: 'Badge updated successfully' })
  update(@Param('id') id: string, @Body() updateBadgeDto: UpdateBadgeDto) {
    return this.badgeService.update(id, updateBadgeDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Delete badge' })
  @ApiResponse({ status: 200, description: 'Badge deleted successfully' })
  remove(@Param('id') id: string) {
    return this.badgeService.remove(id);
  }

  @Post('assign')
  @Roles('SUPER_ADMIN', 'COORDINATOR', 'LEVEL_TEACHER')
  @ApiOperation({ summary: 'Assign badge to user' })
  @ApiResponse({ status: 201, description: 'Badge assigned successfully' })
  assignToUser(@Body() assignDto: AssignBadgeDto) {
    return this.badgeService.assignToUser(assignDto);
  }

  @Delete('user/:userId/badge/:badgeId')
  @Roles('SUPER_ADMIN', 'COORDINATOR')
  @ApiOperation({ summary: 'Remove badge from user' })
  @ApiResponse({ status: 200, description: 'Badge removed successfully' })
  removeUserBadge(@Param('userId') userId: string, @Param('badgeId') badgeId: string) {
    return this.badgeService.removeUserBadge(userId, badgeId);
  }
}
