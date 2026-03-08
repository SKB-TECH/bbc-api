import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  Max,
} from 'class-validator';

export class CreateLevelDto {
  @ApiProperty({ example: 'program-uuid' })
  @IsString()
  @IsNotEmpty()
  programId: string;

  @ApiProperty({ example: 'teacher-uuid', required: false })
  @IsString()
  @IsOptional()
  teacherId?: string;

  @ApiProperty({ example: 'Foundation of Faith' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'LEVEL_1', required: false })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  order: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  objectives?: string;

  @ApiProperty({ default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;

  @ApiProperty({ default: 60, required: false })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  passingScore?: number;

  @ApiProperty({ default: true, required: false })
  @IsBoolean()
  @IsOptional()
  requiresValidation?: boolean;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  estimatedMinutes?: number;
}
