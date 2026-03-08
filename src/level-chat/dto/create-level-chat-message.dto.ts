import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLevelChatMessageDto {
  @ApiProperty({ description: 'Level ID' })
  @IsUUID()
  @IsNotEmpty()
  levelId: string;

  @ApiProperty({ description: 'Message content' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ description: 'Attachment URL (image, file, etc.)' })
  @IsString()
  @IsOptional()
  attachmentUrl?: string;
}
