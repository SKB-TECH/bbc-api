import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray } from 'class-validator';

export class SubmitQuizAttemptDto {
  @ApiProperty({ example: 'quiz-uuid' })
  @IsString()
  @IsNotEmpty()
  quizId: string;

  @ApiProperty({ type: [String], example: ['option-uuid-1'] })
  @IsArray()
  @IsString({ each: true })
  selectedOptionIds: string[];
}
