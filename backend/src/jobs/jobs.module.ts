import { Module } from '@nestjs/common';
import { CertificatesModule } from '../certificates/certificates.module';
import { EventsModule } from '../events/events.module';
import { ParticipantsModule } from '../participants/participants.module';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

@Module({
  imports: [EventsModule, ParticipantsModule, CertificatesModule],
  controllers: [JobsController],
  providers: [JobsService],
})
export class JobsModule {}
