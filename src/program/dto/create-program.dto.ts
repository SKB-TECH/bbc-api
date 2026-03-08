import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class CreateProgramDto {
  @ApiProperty({ example: 'church-uuid' })
  @IsString()
  @IsNotEmpty()
  churchId: string;

  @ApiProperty({ example: 'Bible Basic Course Level 1' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'BBC_L1', required: false })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
