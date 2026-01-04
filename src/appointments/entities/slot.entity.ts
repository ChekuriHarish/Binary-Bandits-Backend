import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Doctor } from '../../doctors/entities/doctor.entity';
import { Time } from './time.entity';

@Entity('slots')
export class Slot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Doctor, (doctor) => doctor.slots, {
    onDelete: 'CASCADE',
  })
  doctor: Doctor;

  @Column({ type: 'date' })
  date: string;

  @Column()
  capacity: number;

  @OneToMany(() => Time, (time) => time.slot)
  times: Time[];
}
