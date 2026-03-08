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
import { ConversationService } from './conversation.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@ApiTags('conversations')
@Controller('conversations')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new conversation or get existing one' })
  create(@Request() req, @Body() createDto: CreateConversationDto) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.create(userId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all conversations for the current user' })
  findAll(@Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.findAll(userId);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get total unread message count' })
  getUnreadCount(@Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.getUnreadCount(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific conversation' })
  findOne(@Param('id') id: string, @Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.findOne(id, userId);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get messages from a conversation' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'before', required: false, description: 'ISO date string for pagination' })
  getMessages(
    @Param('id') id: string,
    @Request() req,
    @Query('limit') limit?: number,
    @Query('before') before?: string,
  ) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.getMessages(id, userId, limit ? +limit : 50, before);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Send a message in a conversation' })
  sendMessage(@Param('id') id: string, @Request() req, @Body() createMessageDto: CreateMessageDto) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.sendMessage(id, userId, createMessageDto);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark conversation as read' })
  markAsRead(@Param('id') id: string, @Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.markAsRead(id, userId);
  }

  @Patch('messages/:messageId')
  @ApiOperation({ summary: 'Edit a message' })
  updateMessage(
    @Param('messageId') messageId: string,
    @Request() req,
    @Body() updateDto: UpdateMessageDto,
  ) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.updateMessage(messageId, userId, updateDto);
  }

  @Delete('messages/:messageId')
  @ApiOperation({ summary: 'Delete a message' })
  deleteMessage(@Param('messageId') messageId: string, @Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.conversationService.deleteMessage(messageId, userId);
  }
}
