import { IsString, IsNotEmpty, IsOptional, IsUUID, IsEnum, IsDateString, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum AppointmentType {
  PHYSICAL_MEETING = 'PHYSICAL_MEETING',
  VIDEO_CALL = 'VIDEO_CALL',
  PHONE_CALL = 'PHONE_CALL',
}

export class CreateAppointmentDto {
  @ApiProperty({ description: 'Church ID' })
  @IsUUID()
  @IsNotEmpty()
  churchId: string;

  @ApiPropertyOptional({ description: 'Level ID' })
  @IsUUID()
  @IsOptional()
  levelId?: string;

  @ApiProperty({ description: 'Student ID' })
  @IsUUID()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty({ enum: AppointmentType, default: AppointmentType.PHYSICAL_MEETING })
  @IsEnum(AppointmentType)
  @IsNotEmpty()
  type: AppointmentType;

  @ApiProperty({ description: 'Appointment title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: 'Appointment description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Location for physical meeting' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({ description: 'Meeting URL for video call' })
  @IsString()
  @IsOptional()
  meetingUrl?: string;

  @ApiProperty({ description: 'Scheduled date and time' })
  @IsDateString()
  @IsNotEmpty()
  scheduledAt: string;

  @ApiPropertyOptional({ description: 'Duration in minutes', default: 60 })
  @IsInt()
  @Min(15)
  @IsOptional()
  durationMin?: number;

  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}
