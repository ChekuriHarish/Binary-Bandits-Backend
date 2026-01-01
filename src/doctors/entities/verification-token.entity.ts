import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Doctor } from './doctor.entity';

@Entity('verification_tokens')
export class VerificationToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  token: string;

  @Column()
  expiresAt: Date;

  @Column({ default: false })
  isUsed: boolean;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @ManyToOne(() => Doctor, (doctor) => doctor.verificationTokens)
  doctor: Doctor;
}
