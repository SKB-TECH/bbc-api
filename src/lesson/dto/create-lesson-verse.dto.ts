import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class CreateLessonVerseDto {
  @ApiProperty({ example: 'Genesis 1:1' })
  @IsString()
  @IsNotEmpty()
  reference: string;

  @ApiProperty({ example: 'In the beginning God created...', required: false })
  @IsString()
  @IsOptional()
  text?: string;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  order?: number;

  @ApiProperty({ default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isMemoryVerse?: boolean;
}
