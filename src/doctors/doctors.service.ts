import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepo: Repository<Doctor>,
  ) {}

  async register(dto: RegisterDoctorDto): Promise<{ message: string }> {
    const existingDoctor: Doctor | null = await this.doctorRepo.findOne({
      where: { email: dto.email },
    });

    if (existingDoctor) {
      throw new BadRequestException('Doctor already exists');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const hashedPassword: string = await bcrypt.hash(dto.password, 10);

    const doctor: Doctor = this.doctorRepo.create({
      email: dto.email,
      password: hashedPassword,
      isVerified: false,
    });

    await this.doctorRepo.save(doctor);

    return {
      message: 'Doctor registered successfully',
    };
  }
}
