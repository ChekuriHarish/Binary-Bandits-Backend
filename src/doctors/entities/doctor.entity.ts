import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Profile } from './profile.entity';
import { VerificationToken } from './verification-token.entity';
import { Availability } from './availability.entity';
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Slot } from '../../appointments/entities/slot.entity';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column()
  password: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column('text', { array: true, nullable: true })
  specializations: string[];

  @OneToOne(() => Profile, (profile) => profile.doctor)
  profile: Profile;

  @OneToMany(() => VerificationToken, (token) => token.doctor)
  verificationTokens: VerificationToken[];

  @OneToMany(() => Availability, (availability) => availability.doctor)
  availabilities: Availability[];

  @OneToMany(() => Appointment, (appointment) => appointment.doctor)
  appointments: Appointment[];

  @OneToMany(() => Slot, (slot) => slot.doctor)
  slots: Slot[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
