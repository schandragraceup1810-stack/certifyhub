import { Module } from '@nestjs/common';
import { ParticipantsModule } from '../participants/participants.module';
import { ExpiryService } from './expiry.service';

@Module({
  imports: [ParticipantsModule],
  providers: [ExpiryService],
})
export class CronModule {}
