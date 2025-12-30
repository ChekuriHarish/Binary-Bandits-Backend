// import { Module } from '@nestjs/common';
// import { TypeOrmModule } from '@nestjs/typeorm';
// import { DoctorsModule } from './doctors/doctors.module';
// import { Doctor } from './doctors/entities/doctor.entity';
// import { Profile } from './doctors/entities/profile.entity';
// import { VerificationToken } from './doctors/entities/verification-token.entity';
// import { Availability } from './doctors/entities/availability.entity';

// @Module({
//   imports: [
//     TypeOrmModule.forRoot({
//       type: 'postgres',
//       host: 'localhost',
//       port: 5432,
//       username: 'postgres',
//       password: 'nnrg',
//       database: 'doctor_db',
//       entities: [Doctor, Profile, VerificationToken, Availability],
//       synchronize: true,
//     }),
//     DoctorsModule,
//   ],
// })
// export class AppModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsModule } from './doctors/doctors.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: true,
      ssl: {
        rejectUnauthorized: false,
      },
    }),
    DoctorsModule,
  ],
})
export class AppModule {}
