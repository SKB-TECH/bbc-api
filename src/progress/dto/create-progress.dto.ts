import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsInt, IsEnum, IsNumber } from 'class-validator';

export class CreateProgressDto {
  @ApiProperty({ example: 'lesson-uuid' })
  @IsString()
  @IsNotEmpty()
  lessonId: string;

  @ApiProperty({ example: 'enrollment-uuid' })
  @IsString()
  @IsNotEmpty()
  enrollmentId: string;

  @ApiProperty({ enum: ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'], default: 'IN_PROGRESS' })
  @IsEnum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'])
  @IsOptional()
  status?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  completionPercent?: number;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  timeSpentSec?: number;
}
