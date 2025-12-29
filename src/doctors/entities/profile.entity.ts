import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Doctor } from './doctor.entity';

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  experience: number;

  @Column()
  consultationHours: string;

  @Column({ nullable: true })
  bio: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @OneToOne(() => Doctor, (doctor) => doctor.profile)
  @JoinColumn() // FK lives here
  doctor: Doctor;
}
