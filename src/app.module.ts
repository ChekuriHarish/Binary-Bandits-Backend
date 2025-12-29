import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsModule } from './doctors/doctors.module';
import { Doctor } from './doctors/entities/doctor.entity';
import { Profile } from './doctors/entities/profile.entity';
import { VerificationToken } from './doctors/entities/verification-token.entity';
import { Specialization } from './doctors/entities/specialization.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres', // change if needed
      password: 'nnrg', // change if needed
      database: 'doctor_db', // your DB name
      entities: [Doctor, Profile, VerificationToken, Specialization],
      synchronize: true, // dev only ✅
    }),
    DoctorsModule,
  ],
})
export class AppModule {}
