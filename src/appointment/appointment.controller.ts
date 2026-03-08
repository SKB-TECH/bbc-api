import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@ApiTags('appointments')
@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new appointment (teacher only)' })
  create(@Request() req, @Body() createDto: CreateAppointmentDto) {
    const teacherId = req.user?.sub || 'temp-teacher-id';
    return this.appointmentService.create(teacherId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all appointments with filters' })
  @ApiQuery({ name: 'churchId', required: false })
  @ApiQuery({ name: 'teacherId', required: false })
  @ApiQuery({ name: 'studentId', required: false })
  @ApiQuery({ name: 'levelId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'upcoming', required: false, type: Boolean })
  findAll(
    @Query('churchId') churchId?: string,
    @Query('teacherId') teacherId?: string,
    @Query('studentId') studentId?: string,
    @Query('levelId') levelId?: string,
    @Query('status') status?: string,
    @Query('upcoming') upcoming?: string,
  ) {
    return this.appointmentService.findAll({
      churchId,
      teacherId,
      studentId,
      levelId,
      status,
      upcoming: upcoming === 'true',
    });
  }

  @Get('my-appointments')
  @ApiOperation({ summary: 'Get my upcoming appointments' })
  getMyAppointments(@Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    const role = req.user?.role || 'MEMBER';
    return this.appointmentService.getMyAppointments(userId, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific appointment' })
  findOne(@Param('id') id: string) {
    return this.appointmentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an appointment' })
  update(@Param('id') id: string, @Request() req, @Body() updateDto: UpdateAppointmentDto) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.appointmentService.update(id, userId, updateDto);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: 'Confirm an appointment (student)' })
  confirm(@Param('id') id: string, @Request() req) {
    const studentId = req.user?.sub || 'temp-student-id';
    return this.appointmentService.confirm(id, studentId);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Mark appointment as completed (teacher)' })
  complete(@Param('id') id: string, @Request() req) {
    const teacherId = req.user?.sub || 'temp-teacher-id';
    return this.appointmentService.complete(id, teacherId);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel an appointment' })
  cancel(@Param('id') id: string, @Request() req, @Body('cancelReason') cancelReason: string) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.appointmentService.cancel(id, userId, cancelReason);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an appointment (teacher only)' })
  remove(@Param('id') id: string, @Request() req) {
    const userId = req.user?.sub || 'temp-user-id';
    return this.appointmentService.remove(id, userId);
  }
}
