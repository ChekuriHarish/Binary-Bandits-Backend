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
import { Specialization } from './specialization.entity';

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

  // 1 : 1
  @OneToOne(() => Profile, (profile) => profile.doctor)
  profile: Profile;

  // 1 : N
  @OneToMany(() => VerificationToken, (token) => token.doctor)
  verificationTokens: VerificationToken[];

  // 1 : N
  @OneToMany(() => Specialization, (spec) => spec.doctor)
  specializations: Specialization[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
