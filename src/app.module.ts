import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsModule } from './doctors/doctors.module';
import { Doctor } from './doctors/entities/doctor.entity';
import { Profile } from './doctors/entities/profile.entity';
import { VerificationToken } from './doctors/entities/verification-token.entity';
import { Availability } from './doctors/entities/availability.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres', // change if needed
      password: 'nnrg',     // change if needed
      database: 'doctor_db',
      entities: [
        Doctor,
        Profile,
        VerificationToken,
        Availability,
      ],
      synchronize: true, // ✅ dev only
    }),
    DoctorsModule,
  ],
})
export class AppModule {}
