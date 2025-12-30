import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Profile } from './profile.entity';
import { VerificationToken } from './verification-token.entity';
import { Availability } from './availability.entity';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  isVerified: boolean;

  // 🔹 Specializations stored as array (NO separate table)
  @Column('text', { array: true, nullable: true })
  specializations: string[];

  // 🔹 1 : 1 → Profile
  @OneToOne(() => Profile, (profile) => profile.doctor)
  profile: Profile;

  // 🔹 1 : N → Verification Tokens
  @OneToMany(() => VerificationToken, (token) => token.doctor)
  verificationTokens: VerificationToken[];

  // 🔹 1 : N → Availability
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @OneToMany(() => Availability, (availability) => availability.doctor)
  availabilities: Availability[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
