import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsEnum } from 'class-validator';

export class CreateAnnouncementDto {
  @ApiProperty({ example: 'church-uuid' })
  @IsString()
  @IsNotEmpty()
  churchId: string;

  @ApiProperty({ example: 'Welcome to Level 1!' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'We are excited to have you...' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ enum: ['GENERAL', 'LEVEL_ANNOUNCEMENT', 'REMINDER', 'ENCOURAGEMENT', 'VALIDATION', 'CERTIFICATE'] })
  @IsEnum(['GENERAL', 'LEVEL_ANNOUNCEMENT', 'REMINDER', 'ENCOURAGEMENT', 'VALIDATION', 'CERTIFICATE'])
  type: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  authorId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  levelId?: string;

  @ApiProperty({ default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isPinned?: boolean;

  @ApiProperty({ default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
