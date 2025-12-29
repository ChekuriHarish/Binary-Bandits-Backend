import { Controller, Post, Body } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { VerifyDoctorDto } from './dto/verify-doctor.dto';
import { CreateProfileDto } from './dto/create-profile.dto';
import { AddSpecializationDto } from './dto/add-specialization.dto';

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  // 🔹 REGISTER
  @Post('register')
  register(@Body() dto: RegisterDoctorDto) {
    return this.doctorsService.register(dto);
  }

  // 🔹 VERIFY
  @Post('verify')
  verify(@Body() dto: VerifyDoctorDto) {
    return this.doctorsService.verifyDoctor(dto.token);
  }

  // 🔹 PROFILE
  @Post('profile')
  createProfile(@Body() dto: CreateProfileDto) {
    return this.doctorsService.createOrUpdateProfile(dto);
  }

  // 🔹 SPECIALIZATIONS
  @Post('specializations')
  addSpecializations(@Body() dto: AddSpecializationDto) {
    return this.doctorsService.addSpecializations(dto);
  }
}
