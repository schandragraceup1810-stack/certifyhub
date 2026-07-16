import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import PDFDocument from 'pdfkit';
import { Participant } from '../participants/participant.entity';

const GENERATED_DIR = path.join(__dirname, '..', '..', 'generated');

@Injectable()
export class CertificatesService {
  constructor() {
    if (!fs.existsSync(GENERATED_DIR)) fs.mkdirSync(GENERATED_DIR, { recursive: true });
  }

  /** Renders a single-page certificate PDF to disk and returns its file path. */
  generatePdf(participant: Participant, eventTitle: string): Promise<string> {
    const filePath = path.join(GENERATED_DIR, `${participant.code}.pdf`);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      doc
        .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
        .lineWidth(3)
        .stroke('#4f46e5');

      doc
        .fontSize(32)
        .fillColor('#111')
        .text('Certificate of Completion', 0, 120, { align: 'center' });

      doc
        .fontSize(14)
        .fillColor('#555')
        .text('This certifies that', 0, 190, { align: 'center' });

      doc
        .fontSize(28)
        .fillColor('#4f46e5')
        .text(participant.name, 0, 220, { align: 'center' });

      doc
        .fontSize(14)
        .fillColor('#555')
        .text(`has successfully completed`, 0, 270, { align: 'center' })
        .text(eventTitle, 0, 292, { align: 'center' });

      doc
        .fontSize(10)
        .fillColor('#999')
        .text(`Certificate code: ${participant.code}`, 0, doc.page.height - 80, {
          align: 'center',
        });

      doc.end();
      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);
    });
  }
}
