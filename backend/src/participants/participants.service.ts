import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { Participant } from './participant.entity';

@Injectable()
export class ParticipantsService {
  constructor(@InjectRepository(Participant) private participants: Repository<Participant>) {}

  async addMany(eventId: number, dto: AddParticipantsDto) {
    const entities = dto.participants.map((p) =>
      this.participants.create({
        eventId,
        name: p.name,
        email: p.email,
        code: uuidv4().slice(0, 8),
      }),
    );
    return this.participants.save(entities);
  }

  findByEvent(eventId: number) {
    return this.participants.find({ where: { eventId }, order: { id: 'ASC' } });
  }

  findByCode(code: string) {
    return this.participants.findOne({ where: { code } });
  }

  async markGenerated(id: number, certificatePath: string) {
    await this.participants.update(id, {
      certificateGeneratedAt: new Date(),
      certificatePath,
    });
  }

  async expireOlderThan(cutoff: Date) {
    return this.participants
      .createQueryBuilder()
      .update(Participant)
      .set({ isExpired: true })
      .where('certificateGeneratedAt IS NOT NULL')
      .andWhere('certificateGeneratedAt < :cutoff', { cutoff })
      .andWhere('isExpired = false')
      .execute();
  }
}
