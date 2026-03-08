import { PartialType } from '@nestjs/swagger';
import { CreateTeacherRemarkDto } from './create-teacher-remark.dto';

export class UpdateTeacherRemarkDto extends PartialType(CreateTeacherRemarkDto) {}
