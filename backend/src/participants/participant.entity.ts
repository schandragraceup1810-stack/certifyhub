import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Event } from '../events/event.entity';

@Entity('participants')
export class Participant {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Event, (e) => e.participants, { onDelete: 'CASCADE' })
  event: Event;

  @Column()
  eventId: number;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ unique: true })
  code: string;

  @Column({ type: 'datetime', nullable: true })
  certificateGeneratedAt: Date | null;

  @Column({ nullable: true })
  certificatePath: string | null;

  @Column({ default: false })
  isExpired: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
