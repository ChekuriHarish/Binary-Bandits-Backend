// import { Injectable, BadRequestException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { Appointment, AppointmentStatus } from './entities/appointment.entity';
// import { Doctor } from '../doctors/entities/doctor.entity';

// @Injectable()
// export class AppointmentsService {
//   constructor(
//     @InjectRepository(Appointment)
//     private readonly appointmentRepo: Repository<Appointment>,

//     @InjectRepository(Doctor)
//     private readonly doctorRepo: Repository<Doctor>,
//   ) {}

//   // 🔹 View doctor appointments
//   async getDoctorAppointments(doctorId: string) {
//     const doctor = await this.doctorRepo.findOne({
//       where: { id: doctorId },
//     });

//     if (!doctor) {
//       throw new BadRequestException('Doctor not found');
//     }

//     const appointments = await this.appointmentRepo.find({
//       where: { doctor: { id: doctorId } },
//       relations: ['patient'],
//       order: { appointmentDate: 'ASC' },
//     });

//     return appointments.map((a) => ({
//       appointmentId: a.id,
//       date: a.appointmentDate,
//       status: a.status,
//       patient: {
//         name: a.patient.name,
//         email: a.patient.email,
//         phone: a.patient.phone,
//       },
//     }));
//   }

//   // 🔹 Cancel appointment
//   async cancelAppointment(appointmentId: string) {
//     const appointment = await this.appointmentRepo.findOne({
//       where: { id: appointmentId },
//     });

//     if (!appointment) {
//       throw new BadRequestException('Appointment not found');
//     }

//     if (appointment.status === AppointmentStatus.CANCELLED) {
//       throw new BadRequestException('Already cancelled');
//     }

//     appointment.status = AppointmentStatus.CANCELLED;
//     await this.appointmentRepo.save(appointment);

//     // return { message: 'Appointment cancelled successfully' };
//     console.log(
//       `Notification: Appointment cancelled for patient ${appointment.patient.email}`,
//     );
//   }
// }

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

  // 🔹 View doctor appointments
  async getDoctorAppointments(doctorId: string) {
    const doctor = await this.doctorRepo.findOne({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new BadRequestException('Doctor not found');
    }

    const appointments = await this.appointmentRepo.find({
      where: { doctor: { id: doctorId } },
      relations: ['patient'],
      order: { appointmentDate: 'ASC' },
    });

    return appointments.map((a) => ({
      appointmentId: a.id,
      date: a.appointmentDate,
      status: a.status,
      patient: {
        name: a.patient.name,
        email: a.patient.email,
        phone: a.patient.phone,
      },
    }));
  }

  // 🔹 Cancel appointment
  async cancelAppointment(appointmentId: string) {
    const appointment = await this.appointmentRepo.findOne({
      where: { id: appointmentId },
      relations: ['patient'], // 🔥 VERY IMPORTANT FIX
    });

    if (!appointment) {
      throw new BadRequestException('Appointment not found');
    }

    if (appointment.status === AppointmentStatus.CANCELLED) {
      throw new BadRequestException('Already cancelled');
    }

    appointment.status = AppointmentStatus.CANCELLED;
    await this.appointmentRepo.save(appointment);

    // 🔔 Notification (Week-2 requirement)
    console.log(
      `Notification: Appointment cancelled for patient ${appointment.patient.email}`,
    );

    return {
      message: 'Appointment cancelled successfully',
    };
  }
}
