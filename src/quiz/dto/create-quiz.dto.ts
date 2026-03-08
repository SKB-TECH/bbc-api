import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsInt, IsEnum, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class QuizOptionDto {
  @ApiProperty({ example: 'God' })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  value?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  explanation?: string;

  @ApiProperty({ default: 1 })
  @IsInt()
  @IsOptional()
  order?: number;

  @ApiProperty({ default: false })
  @IsBoolean()
  isCorrect: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  matchKey?: string;
}

export class CreateQuizDto {
  @ApiProperty({ example: 'lesson-uuid' })
  @IsString()
  @IsNotEmpty()
  lessonId: string;

  @ApiProperty({ example: 'Who created the world?' })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiProperty({ enum: ['MULTIPLE_CHOICE', 'TRUE_FALSE', 'ORDER_VERSE', 'MATCHING', 'SHORT_TEXT'] })
  @IsEnum(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'ORDER_VERSE', 'MATCHING', 'SHORT_TEXT'])
  type: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  explanation?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  order: number;

  @ApiProperty({ default: 10 })
  @IsInt()
  @IsOptional()
  points?: number;

  @ApiProperty({ default: true })
  @IsBoolean()
  @IsOptional()
  isRequired?: boolean;

  @ApiProperty({ default: false })
  @IsBoolean()
  @IsOptional()
  allowsMultiSelect?: boolean;

  @ApiProperty({ type: [QuizOptionDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizOptionDto)
  @IsOptional()
  options?: QuizOptionDto[];
}
