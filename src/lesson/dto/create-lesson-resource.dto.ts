import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, IsEnum } from 'class-validator';

export class CreateLessonResourceDto {
  @ApiProperty({ enum: ['AUDIO', 'PDF', 'IMAGE', 'VIDEO', 'LINK', 'OTHER'] })
  @IsEnum(['AUDIO', 'PDF', 'IMAGE', 'VIDEO', 'LINK', 'OTHER'])
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 'Creation Audio' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'https://example.com/resource.pdf' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  mimeType?: string;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  fileSize?: number;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  durationSec?: number;

  @ApiProperty({ default: 1, required: false })
  @IsInt()
  @IsOptional()
  order?: number;

  @ApiProperty({ default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isPrimary?: boolean;
}
