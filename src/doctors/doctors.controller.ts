import { Controller, Post, Body, Get } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { VerifyDoctorDto } from './dto/verify-doctor.dto';
import { CreateProfileDto } from './dto/create-profile.dto';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { Param } from '@nestjs/common';
import { Query } from '@nestjs/common';
import { CreateRecurringAvailabilityDto } from './dto/create-recurring-availability.dto';

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  //  REGISTER
  @Post('register')
  register(@Body() dto: RegisterDoctorDto) {
    return this.doctorsService.register(dto);
  }

  //  VERIFY
  @Post('verify')
  verify(@Body() dto: VerifyDoctorDto) {
    return this.doctorsService.verifyDoctor(dto.token);
  }

  //  PROFILE
  @Post('profile')
  createProfile(@Body() dto: CreateProfileDto) {
    return this.doctorsService.createOrUpdateProfile(dto);
  }

  //  AVAILABILITY
  @Post('availability')
  addAvailability(@Body() dto: CreateAvailabilityDto) {
    return this.doctorsService.addAvailability(dto);
  }

  //  GET ALL DOCTORS
  @Get()
  getAllDoctors() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call
    return this.doctorsService.getAllDoctors();
  }

  //  GET DOCTOR BY ID
  @Get(':id')
  getDoctorById(@Param('id') id: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.doctorsService.getDoctorById(id);
  }

  //  CHECK AVAILABILITY
  @Get(':id/availability')
  checkAvailability(@Param('id') id: string, @Query('date') date: string) {
    return this.doctorsService.checkDoctorAvailability(id, date);
  }

  //  RECURRING AVAILABILITY
  @Post('availability/recurring')
  addRecurringAvailability(@Body() dto: CreateRecurringAvailabilityDto) {
    return this.doctorsService.addRecurringAvailability(dto);
  }
}
