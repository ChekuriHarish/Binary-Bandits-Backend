import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

import { Doctor } from './entities/doctor.entity';
import { VerificationToken } from './entities/verification-token.entity';
import { Profile } from './entities/profile.entity';
import { Availability } from './entities/availability.entity';

import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { CreateProfileDto } from './dto/create-profile.dto';
import {
  CreateAvailabilityDto,
  SchedulingType,
} from './dto/create-availability.dto';
import { CreateRecurringAvailabilityDto } from './dto/create-recurring-availability.dto';

import { Slot } from '../appointments/entities/slot.entity';
import { Time } from '../appointments/entities/time.entity';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepo: Repository<Doctor>,

    @InjectRepository(VerificationToken)
    private readonly tokenRepo: Repository<VerificationToken>,

    @InjectRepository(Profile)
    private readonly profileRepo: Repository<Profile>,

    @InjectRepository(Availability)
    private readonly availabilityRepo: Repository<Availability>,

    @InjectRepository(Slot)
    private readonly slotRepo: Repository<Slot>,

    @InjectRepository(Time)
    private readonly timeRepo: Repository<Time>,
  ) {}

  // REGISTER DOCTOR
  async register(dto: RegisterDoctorDto) {
    const exists = await this.doctorRepo.findOne({
      where: { email: dto.email },
    });
    if (exists) throw new BadRequestException('Doctor already exists');

    const doctor = await this.doctorRepo.save(
      this.doctorRepo.create({
        email: dto.email,
        password: await bcrypt.hash(dto.password, 10),
        isVerified: false,
        specializations: [],
      }),
    );

    await this.tokenRepo.save(
      this.tokenRepo.create({
        token: uuidv4(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        isUsed: false,
        doctor,
      }),
    );

    return {
      success: true,
      message: 'Doctor registered successfully',
      data: doctor,
    };
  }

  // VERIFY DOCTOR
  async verifyDoctor(tokenValue: string) {
    const token = await this.tokenRepo.findOne({
      where: { token: tokenValue },
      relations: ['doctor'],
    });

    if (!token) throw new BadRequestException('Invalid token');
    if (token.isUsed) throw new BadRequestException('Token already used');
    if (token.expiresAt < new Date())
      throw new BadRequestException('Token expired');

    token.isUsed = true;
    token.doctor.isVerified = true;

    const doctor = await this.doctorRepo.save(token.doctor);
    await this.tokenRepo.save(token);

    return {
      success: true,
      message: 'Doctor verified successfully',
      data: doctor,
    };
  }

  // CREATE / UPDATE PROFILE
  async createOrUpdateProfile(dto: CreateProfileDto) {
    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
    });
    if (!doctor || !doctor.isVerified)
      throw new BadRequestException('Doctor not verified');

    let profile = await this.profileRepo.findOne({
      where: { doctor: { id: doctor.id } },
      relations: ['doctor'],
    });

    if (!profile) {
      profile = this.profileRepo.create({ ...dto, doctor });
    } else {
      profile.experience = dto.experience;
      profile.bio = dto.bio;
    }

    const saved = await this.profileRepo.save(profile);

    return {
      success: true,
      message: 'Profile saved successfully',
      data: saved,
    };
  }

  // ADD AVAILABILITY (STREAM / WAVE)
  async addAvailability(dto: CreateAvailabilityDto) {
    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
    });
    if (!doctor || !doctor.isVerified) {
      throw new BadRequestException('Doctor not verified');
    }

    const schedulingType = dto.schedulingType ?? SchedulingType.STREAM;

    const availability = await this.availabilityRepo.save(
      this.availabilityRepo.create({
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
        capacity: dto.capacity,
        schedulingType,
        doctor,
      }),
    );

    const result =
      schedulingType === SchedulingType.STREAM
        ? await this.generateStreamSlots({
            doctor,
            date: dto.date,
            startTime: dto.startTime,
            endTime: dto.endTime,
          })
        : await this.generateWaveSlots({
            doctor,
            date: dto.date,
            startTime: dto.startTime,
            endTime: dto.endTime,
            totalCapacity: dto.capacity,
          });

    return {
      success: true,
      schedulingType,
      date: availability.date,
      capacity: availability.capacity,
      times: result.times.map((t) => t.time),
    };
  }

  // STREAM SLOT + TIME GENERATION
  private async generateStreamSlots(input: {
    doctor: Doctor;
    date: string;
    startTime: string;
    endTime: string;
  }) {
    const INTERVAL_MIN = 15;

    const start = this.toMinutes(input.startTime);
    const end = this.toMinutes(input.endTime);

    if (start >= end) {
      throw new BadRequestException('Invalid time range');
    }

    const slot = await this.slotRepo.save(
      this.slotRepo.create({
        doctor: input.doctor,
        date: input.date,
        capacity: 999,
      }),
    );

    const times: Time[] = [];
    let current = start;

    while (current < end) {
      times.push(
        this.timeRepo.create({
          slot,
          time: this.fromMinutes(current),
          isAvailable: true,
        }),
      );
      current += INTERVAL_MIN;
    }

    const savedTimes = await this.timeRepo.save(times);

    return {
      slots: [slot],
      times: savedTimes,
    };
  }

  // WAVE SLOT + TIME GENERATION
  private async generateWaveSlots(input: {
    doctor: Doctor;
    date: string;
    startTime: string;
    endTime: string;
    totalCapacity: number;
  }) {
    const SLOT_MIN = 60;
    const PER_WAVE = 5;

    let remaining = input.totalCapacity;
    let current = this.toMinutes(input.startTime);
    const end = this.toMinutes(input.endTime);

    const slots: Slot[] = [];
    const times: Time[] = [];

    while (current + SLOT_MIN <= end && remaining > 0) {
      const cap = Math.min(PER_WAVE, remaining);

      const slot = await this.slotRepo.save(
        this.slotRepo.create({
          doctor: input.doctor,
          date: input.date,
          capacity: cap,
        }),
      );

      const time = await this.timeRepo.save(
        this.timeRepo.create({
          slot,
          time: this.fromMinutes(current),
          isAvailable: true,
        }),
      );

      slots.push(slot);
      times.push(time);

      remaining -= cap;
      current += SLOT_MIN;
    }

    return { slots, times };
  }

  // HELPERS
  private toMinutes(t: string): number {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  }

  private fromMinutes(m: number): string {
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(
      m % 60,
    ).padStart(2, '0')}`;
  }

  // GETTERS
  async getAllDoctors() {
    const doctors = await this.doctorRepo.find({
      where: { isVerified: true },
      relations: ['profile', 'availabilities'],
    });

    return { success: true, data: doctors };
  }

  async getDoctorById(id: string) {
    const doctor = await this.doctorRepo.findOne({
      where: { id, isVerified: true },
      relations: ['profile', 'availabilities'],
    });
    if (!doctor) throw new BadRequestException('Doctor not found');

    return { success: true, data: doctor };
  }

  async checkDoctorAvailability(doctorId: string, date: string) {
    const availability = await this.availabilityRepo.findOne({
      where: { doctor: { id: doctorId }, date },
    });

    return {
      success: true,
      available: !!availability && availability.capacity > 0,
      data: availability ?? null,
    };
  }

  async addRecurringAvailability(dto: CreateRecurringAvailabilityDto) {
    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
    });
    if (!doctor || !doctor.isVerified)
      throw new BadRequestException('Doctor not verified');

    const days = dto.days.map((d) => d.toUpperCase());
    const MAP = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    const result: Availability[] = [];

    for (
      let d = new Date(dto.startDate);
      d <= new Date(dto.endDate);
      d.setDate(d.getDate() + 1)
    ) {
      if (days.includes(MAP[d.getDay()])) {
        result.push(
          this.availabilityRepo.create({
            date: d.toISOString().split('T')[0],
            startTime: dto.startTime,
            endTime: dto.endTime,
            capacity: dto.capacity,
            doctor,
          }),
        );
      }
    }

    const saved = await this.availabilityRepo.save(result);

    return {
      success: true,
      created: saved.length,
      data: saved,
    };
  }
}
