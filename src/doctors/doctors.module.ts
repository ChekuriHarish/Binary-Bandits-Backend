import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsService } from './doctors.service';
import { DoctorsController } from './doctors.controller';
import { Doctor } from './entities/doctor.entity';
import { VerificationToken } from './entities/verification-token.entity';
import { Profile } from './entities/profile.entity';
import { Availability } from './entities/availability.entity';
import { Slot } from '../appointments/entities/slot.entity';
import { Time } from '../appointments/entities/time.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Doctor,
      VerificationToken,
      Profile,
      Availability,
      Slot,
      Time,
    ]),
  ],
  providers: [DoctorsService],
  controllers: [DoctorsController],
  exports: [DoctorsService],
})
export class DoctorsModule {}
