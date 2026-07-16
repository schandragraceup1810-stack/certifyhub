import { Controller, Get, GoneException, NotFoundException, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import * as fs from 'fs';
import { ParticipantsService } from '../participants/participants.service';

@Controller('certificates')
export class CertificatesController {
  constructor(private participants: ParticipantsService) {}

  @Get(':code')
  async lookup(@Param('code') code: string) {
    const participant = await this.participants.findByCode(code);
    if (!participant) throw new NotFoundException('No certificate found for this code');

    return {
      name: participant.name,
      code: participant.code,
      ready: !!participant.certificateGeneratedAt,
      expired: participant.isExpired,
      generatedAt: participant.certificateGeneratedAt,
    };
  }

  @Get(':code/download')
  async download(@Param('code') code: string, @Res() res: Response) {
    const participant = await this.participants.findByCode(code);
    if (!participant) throw new NotFoundException('No certificate found for this code');
    if (participant.isExpired) {
      throw new GoneException('This certificate download link has expired');
    }
    if (!participant.certificatePath || !fs.existsSync(participant.certificatePath)) {
      throw new NotFoundException('Certificate has not been generated yet');
    }
    res.download(participant.certificatePath, `certificate-${participant.code}.pdf`);
  }
}
