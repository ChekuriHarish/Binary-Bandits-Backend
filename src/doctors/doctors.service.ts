import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { VerificationToken } from './entities/verification-token.entity';
import { Profile } from './entities/profile.entity';
import { Specialization } from './entities/specialization.entity';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { CreateProfileDto } from './dto/create-profile.dto';
import { AddSpecializationDto } from './dto/add-specialization.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepo: Repository<Doctor>,

    @InjectRepository(VerificationToken)
    private readonly tokenRepo: Repository<VerificationToken>,

    @InjectRepository(Profile)
    private readonly profileRepo: Repository<Profile>,

    @InjectRepository(Specialization)
    private readonly specializationRepo: Repository<Specialization>,
  ) {}

  // 🔹 REGISTER DOCTOR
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
    });

    await this.doctorRepo.save(doctor);

    const token = this.tokenRepo.create({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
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

  // 🔹 VERIFY DOCTOR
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

  // 🔹 CREATE / UPDATE PROFILE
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
        consultationHours: dto.consultationHours,
        bio: dto.bio,
        doctor,
      });
    } else {
      profile.experience = dto.experience;
      profile.consultationHours = dto.consultationHours;
      profile.bio = dto.bio;
    }

    await this.profileRepo.save(profile);

    return { message: 'Profile saved successfully' };
  }

  // 🔹 ADD SPECIALIZATIONS
  async addSpecializations(
    dto: AddSpecializationDto,
  ): Promise<{ message: string }> {
    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
    });

    if (!doctor || !doctor.isVerified) {
      throw new BadRequestException('Doctor not verified or not found');
    }

    for (const specName of dto.specializations) {
      const spec = this.specializationRepo.create({
        name: specName,
        doctor,
      });
      await this.specializationRepo.save(spec);
    }

    return { message: 'Specializations added successfully' };
  }
}
