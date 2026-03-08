import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';

export class CreateLessonDto {
  @ApiProperty({ example: 'module-uuid' })
  @IsString()
  @IsNotEmpty()
  moduleId: string;

  @ApiProperty({ example: 'God is Creator' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'LESSON_1', required: false })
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
  summary?: string;

  @ApiProperty({ example: 'In the beginning, God created...' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  conclusion?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  teacherRemarks?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  practicalExercise?: string;

  @ApiProperty({ example: 'Genesis 1:1', required: false })
  @IsString()
  @IsOptional()
  verseToMemorize?: string;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  estimatedMinutes?: number;

  @ApiProperty({ default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
