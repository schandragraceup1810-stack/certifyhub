import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEventDto } from './dto/create-event.dto';
import { Event } from './event.entity';

@Injectable()
export class EventsService {
  constructor(@InjectRepository(Event) private events: Repository<Event>) {}

  create(dto: CreateEventDto, userId: number) {
    const event = this.events.create({ ...dto, createdById: userId });
    return this.events.save(event);
  }

  findAll() {
    return this.events.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    const event = await this.events.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async remove(id: number) {
    const event = await this.findOne(id);
    await this.events.remove(event);
  }
}
