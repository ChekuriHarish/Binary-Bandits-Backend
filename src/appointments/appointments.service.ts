import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment, AppointmentStatus } from './entities/appointment.entity';
import { Doctor } from '../doctors/entities/doctor.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepo: Repository<Appointment>,

    @InjectRepository(Doctor)
    private readonly doctorRepo: Repository<Doctor>,
  ) {}

  async getDoctorAppointments(doctorId: string) {
    const doctor = await this.doctorRepo.findOne({
      where: { id: doctorId },
    });
    if (!doctor) throw new BadRequestException('Doctor not found');

    const appointments = await this.appointmentRepo.find({
      where: { doctor: { id: doctorId } },
      relations: ['patient'],
      order: { appointmentDate: 'ASC' },
    });

    return {
      success: true,
      count: appointments.length,
      data: appointments,
    };
  }

  async cancelAppointment(appointmentId: string) {
    const appointment = await this.appointmentRepo.findOne({
      where: { id: appointmentId },
      relations: ['patient'],
    });
    if (!appointment) throw new BadRequestException('Appointment not found');

    appointment.status = AppointmentStatus.CANCELLED;
    const saved = await this.appointmentRepo.save(appointment);

    console.log(
      `Notification sent to ${appointment.patient.email} (cancelled)`,
    );

    return {
      success: true,
      message: 'Appointment cancelled',
      data: saved,
    };
  }
}
