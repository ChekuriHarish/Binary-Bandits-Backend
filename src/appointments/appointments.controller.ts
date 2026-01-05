import { Controller, Get, Param, Patch } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  // 🔹 View all appointments of a doctor
  @Get('doctor/:doctorId')
  getDoctorAppointments(@Param('doctorId') doctorId: string) {
    return this.appointmentsService.getDoctorAppointments(doctorId);
  }

  // 🔹 Cancel appointment
  @Patch(':appointmentId/cancel')
  cancelAppointment(@Param('appointmentId') appointmentId: string) {
    return this.appointmentsService.cancelAppointment(appointmentId);
  }
}
