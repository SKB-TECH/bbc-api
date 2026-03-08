import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateCertificateDto {
  @ApiProperty({ example: 'user-uuid' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ example: 'level-uuid' })
  @IsString()
  @IsNotEmpty()
  levelId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  pdfUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  certificateNumber?: string;
}
