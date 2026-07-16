import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ParticipantsService } from '../participants/participants.service';

const LINK_LIFETIME_DAYS = 30;

@Injectable()
export class ExpiryService {
  private readonly logger = new Logger(ExpiryService.name);

  constructor(private participants: ParticipantsService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async expireOldCertificateLinks() {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - LINK_LIFETIME_DAYS);

    const result = await this.participants.expireOlderThan(cutoff);
    if (result.affected) {
      this.logger.log(`Expired ${result.affected} certificate download link(s)`);
    }
  }
}
