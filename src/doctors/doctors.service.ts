import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { VerificationToken } from './entities/verification-token.entity';
import { Profile } from './entities/profile.entity';
import { Availability } from './entities/availability.entity';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { CreateProfileDto } from './dto/create-profile.dto';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { CreateRecurringAvailabilityDto } from './dto/create-recurring-availability.dto';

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
  ) {}

  //  REGISTER DOCTOR
  async register(dto: RegisterDoctorDto): Promise<{ message: string }> {
    const existingDoctor = await this.doctorRepo.findOne({
      where: { email: dto.email },
    });

    if (existingDoctor) {
      throw new BadRequestException('Doctor already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const doctor = this.doctorRepo.create({
      email: dto.email,
      password: hashedPassword,
      isVerified: false,
      specializations: [],
    });

    await this.doctorRepo.save(doctor);

    const token = this.tokenRepo.create({
      token: uuidv4(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      isUsed: false,
      doctor,
    });

    await this.tokenRepo.save(token);

    return {
      message: 'Doctor registered successfully. Please verify your account.',
    };
  }

  //  VERIFY DOCTOR
  async verifyDoctor(tokenValue: string): Promise<{ message: string }> {
    const token = await this.tokenRepo.findOne({
      where: { token: tokenValue },
      relations: ['doctor'],
    });

    if (!token) {
      throw new BadRequestException('Invalid verification token');
    }

    if (token.isUsed) {
      throw new BadRequestException('Token already used');
    }

    if (token.expiresAt < new Date()) {
      throw new BadRequestException('Token expired');
    }

    token.doctor.isVerified = true;
    token.isUsed = true;

    await this.doctorRepo.save(token.doctor);
    await this.tokenRepo.save(token);

    return { message: 'Doctor verified successfully' };
  }

  //  CREATE / UPDATE PROFILE
  async createOrUpdateProfile(
    dto: CreateProfileDto,
  ): Promise<{ message: string }> {
    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
    });

    if (!doctor || !doctor.isVerified) {
      throw new BadRequestException('Doctor not verified or not found');
    }

    let profile = await this.profileRepo.findOne({
      where: { doctor: { id: doctor.id } },
      relations: ['doctor'],
    });

    if (!profile) {
      profile = this.profileRepo.create({
        experience: dto.experience,
        bio: dto.bio,
        doctor,
      });
    } else {
      profile.experience = dto.experience;
      profile.bio = dto.bio;
    }

    await this.profileRepo.save(profile);
    return { message: 'Profile saved successfully' };
  }

  //  ADD AVAILABILITY
  async addAvailability(
    dto: CreateAvailabilityDto,
  ): Promise<{ message: string }> {
    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
    });

    if (!doctor || !doctor.isVerified) {
      throw new BadRequestException('Doctor not verified or not found');
    }

    const availability = this.availabilityRepo.create({
      date: dto.date,
      startTime: dto.startTime,
      endTime: dto.endTime,
      capacity: dto.capacity,
      doctor,
    });

    await this.availabilityRepo.save(availability);

    return { message: 'Availability added successfully' };
  }

  //  GET ALL VERIFIED DOCTORS
  async getAllDoctors() {
    const doctors = await this.doctorRepo.find({
      where: { isVerified: true },
      relations: ['profile', 'availabilities'],
      order: { createdAt: 'DESC' },
    });

    return doctors.map((doctor) => ({
      id: doctor.id,
      email: doctor.email,
      specializations: doctor.specializations,
      profile: doctor.profile
        ? {
            experience: doctor.profile.experience,
            bio: doctor.profile.bio,
          }
        : null,
      availabilities: doctor.availabilities.map((a) => ({
        date: a.date,
        startTime: a.startTime,
        endTime: a.endTime,
        capacity: a.capacity,
      })),
    }));
  }

  //  GET DOCTOR BY ID
  async getDoctorById(id: string) {
    const doctor = await this.doctorRepo.findOne({
      where: { id, isVerified: true },
      relations: ['profile', 'availabilities'],
    });

    if (!doctor) {
      throw new BadRequestException('Doctor not found or not verified');
    }

    return {
      id: doctor.id,
      email: doctor.email,
      specializations: doctor.specializations,
      profile: doctor.profile
        ? {
            experience: doctor.profile.experience,
            bio: doctor.profile.bio,
          }
        : null,
      availabilities: doctor.availabilities.map((a) => ({
        date: a.date,
        startTime: a.startTime,
        endTime: a.endTime,
        capacity: a.capacity,
      })),
    };
  }

  //  CHECK DOCTOR AVAILABILITY (capacity based)
  async checkDoctorAvailability(doctorId: string, date: string) {
    const availability = await this.availabilityRepo.findOne({
      where: {
        doctor: { id: doctorId },
        date,
      },
      relations: ['doctor'],
    });
    if (!availability) {
      return {
        available: false,
        message: 'Doctor not available on this date',
      };
    }
    if (availability.capacity <= 0) {
      return {
        available: false,
        message: 'Slots are full for this date',
      };
    }
    return {
      available: true,
      remainingSlots: availability.capacity,
      startTime: availability.startTime,
      endTime: availability.endTime,
    };
  }

  async addRecurringAvailability(
    dto: CreateRecurringAvailabilityDto,
  ): Promise<{ message: string; createdSlots: number }> {
    // 1️⃣ Find doctor
    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
    });
    if (!doctor || !doctor.isVerified) {
      throw new BadRequestException('Doctor not verified or not found');
    }

    // 2️⃣ Date range validation
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);

    if (start > end) {
      throw new BadRequestException('startDate cannot be after endDate');
    }

    // 3️⃣ Normalize days
    const allowedDays = dto.days.map((d) => d.toUpperCase());
    const DAY_MAP = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const availabilities: Availability[] = [];

    // 4️⃣ Loop through dates
    for (
      let date = new Date(start);
      date <= end;
      date.setDate(date.getDate() + 1)
    ) {
      const dayName = DAY_MAP[date.getDay()];
      if (allowedDays.includes(dayName)) {
        const availability = this.availabilityRepo.create({
          date: date.toISOString().split('T')[0], // YYYY-MM-DD
          startTime: dto.startTime,
          endTime: dto.endTime,
          capacity: dto.capacity,
          doctor,
        });
        availabilities.push(availability);
      }
    }

    // 5️⃣ Save all
    if (availabilities.length === 0) {
      throw new BadRequestException(
        'No availability generated for given input',
      );
    }
    await this.availabilityRepo.save(availabilities);
    return {
      message: 'Recurring availability created successfully',
      createdSlots: availabilities.length,
    };
  }
}
