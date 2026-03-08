import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';

export class CreateModuleDto {
  @ApiProperty({ example: 'level-uuid' })
  @IsString()
  @IsNotEmpty()
  levelId: string;

  @ApiProperty({ example: 'Who is God?' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'MOD_1', required: false })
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

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  estimatedMinutes?: number;

  @ApiProperty({ default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
