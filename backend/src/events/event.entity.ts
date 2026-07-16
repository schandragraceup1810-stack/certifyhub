import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Participant } from '../participants/participant.entity';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ default: '' })
  description: string;

  @ManyToOne(() => User, { eager: false })
  createdBy: User;

  @Column()
  createdById: number;

  @OneToMany(() => Participant, (p) => p.event)
  participants: Participant[];

  @CreateDateColumn()
  createdAt: Date;
}
