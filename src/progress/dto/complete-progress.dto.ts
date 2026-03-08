import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class CompleteProgressDto {
  @ApiProperty({ example: 85, required: false })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  score?: number;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  timeSpentSec?: number;
}
