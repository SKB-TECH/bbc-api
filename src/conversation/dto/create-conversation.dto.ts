import { IsArray, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConversationDto {
  @ApiProperty({ description: 'Array of participant user IDs', type: [String] })
  @IsArray()
  @IsNotEmpty()
  participantIds: string[];

  @ApiPropertyOptional({ description: 'Church ID context' })
  @IsUUID()
  @IsOptional()
  churchId?: string;

  @ApiPropertyOptional({ description: 'Initial message' })
  @IsString()
  @IsOptional()
  initialMessage?: string;
}
