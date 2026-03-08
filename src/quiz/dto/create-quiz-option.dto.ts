import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class CreateQuizOptionDto {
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
  @IsOptional()
  isCorrect?: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  matchKey?: string;
}
