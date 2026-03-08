import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTeacherRemarkDto {
  @ApiProperty({ description: 'ID of the student receiving the remark' })
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @ApiPropertyOptional({ description: 'Level ID context' })
  @IsUUID()
  @IsOptional()
  levelId?: string;

  @ApiPropertyOptional({ description: 'Lesson ID context' })
  @IsUUID()
  @IsOptional()
  lessonId?: string;

  @ApiProperty({ description: 'Remark content' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsString()
  @IsOptional()
  note?: string;
}
