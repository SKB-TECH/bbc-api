import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';

export class CreateBadgeDto {
  @ApiProperty({ example: 'church-uuid' })
  @IsString()
  @IsNotEmpty()
  churchId: string;

  @ApiProperty({ example: 'First Lesson Badge' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ['STREAK', 'LEVEL', 'QUIZ', 'MEMORY_VERSE', 'ENGAGEMENT', 'SPECIAL'] })
  @IsEnum(['STREAK', 'LEVEL', 'QUIZ', 'MEMORY_VERSE', 'ENGAGEMENT', 'SPECIAL'])
  category: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  iconUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  requirements?: string;
}
