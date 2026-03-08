import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { LevelChatService } from './level-chat.service';
import { CreateLevelChatMessageDto } from './dto/create-level-chat-message.dto';
import { UpdateLevelChatMessageDto } from './dto/update-level-chat-message.dto';

@ApiTags('level-chat')
@Controller('level-chat')
export class LevelChatController {
  constructor(private readonly levelChatService: LevelChatService) {}

  @Post()
  @ApiOperation({ summary: 'Send a message to level chat' })
  create(@Request() req, @Body() createDto: CreateLevelChatMessageDto) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.levelChatService.create(userId, createDto);
  }

  @Get('level/:levelId')
  @ApiOperation({ summary: 'Get all messages for a specific level' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'before', required: false, description: 'ISO date string for pagination' })
  getLevelMessages(
    @Param('levelId') levelId: string,
    @Request() req,
    @Query('limit') limit?: number,
    @Query('before') before?: string,
  ) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.levelChatService.getLevelMessages(levelId, userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific message' })
  findOne(@Param('id') id: string) {
    return this.levelChatService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit a message' })
  update(@Param('id') id: string, @Request() req, @Body() updateDto: UpdateLevelChatMessageDto) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.levelChatService.update(id, userId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a message' })
  remove(@Param('id') id: string, @Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    const userRole = req.user?.role || 'MEMBER';
    return this.levelChatService.remove(id, userId, userRole);
  }
}
