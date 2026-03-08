import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CreateEnrollmentDto } from './create-enrollment.dto';

export class UpdateEnrollmentDto extends PartialType(CreateEnrollmentDto) {
  @ApiProperty({ enum: ['ACTIVE', 'COMPLETED', 'SUSPENDED', 'DROPPED'], required: false })
  @IsEnum(['ACTIVE', 'COMPLETED', 'SUSPENDED', 'DROPPED'])
  @IsOptional()
  status?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  teacherComment?: string;
}
