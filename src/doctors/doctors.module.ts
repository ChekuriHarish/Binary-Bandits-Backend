import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsService } from './doctors.service';
import { DoctorsController } from './doctors.controller';
import { Doctor } from './entities/doctor.entity';
import { VerificationToken } from './entities/verification-token.entity';
import { Profile } from './entities/profile.entity';
import { Specialization } from './entities/specialization.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Doctor,
      VerificationToken,
      Profile,
      Specialization,
    ]),
  ],
  providers: [DoctorsService],
  controllers: [DoctorsController],
})
export class DoctorsModule {}
