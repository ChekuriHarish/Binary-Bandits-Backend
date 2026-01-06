import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Slot } from './slot.entity';

@Entity('times')
export class Time {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @ManyToOne(() => Slot, (slot) => slot.times, {
    onDelete: 'CASCADE',
  })
  slot: Slot;

  @Column()
  time: string;
  @Column({ default: true })
  isAvailable: boolean;
}
