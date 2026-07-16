import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CertificatesService } from '../certificates/certificates.service';
import { EventsService } from '../events/events.service';
import { ParticipantsService } from '../participants/participants.service';

export type JobStatus = 'pending' | 'processing' | 'done' | 'failed';

export interface JobState {
  jobId: string;
  eventId: number;
  total: number;
  completed: number;
  status: JobStatus;
  error?: string;
}

/**
 * A minimal in-memory background job queue.
 *
 * Deliberately not backed by Redis/BullMQ so the whole app runs with `npm install`
 * and nothing else. The processing loop below (enqueue -> async worker -> progress
 * tracking) mirrors the same pattern a real BullMQ consumer would use — swapping in
 * BullMQ + Redis later means moving this loop into a `@Process()` handler unchanged.
 */
@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);
  private jobs = new Map<string, JobState>();

  constructor(
    private events: EventsService,
    private participants: ParticipantsService,
    private certificates: CertificatesService,
  ) {}

  async startGenerationJob(eventId: number): Promise<JobState> {
    const event = await this.events.findOne(eventId);
    const people = await this.participants.findByEvent(eventId);

    const job: JobState = {
      jobId: uuidv4(),
      eventId,
      total: people.length,
      completed: 0,
      status: 'pending',
    };
    this.jobs.set(job.jobId, job);

    // Fire-and-forget: process in the background, client polls getStatus().
    this.process(job.jobId, event.title).catch((err) => {
      job.status = 'failed';
      job.error = err.message;
      this.logger.error(`Job ${job.jobId} failed: ${err.message}`);
    });

    return job;
  }

  private async process(jobId: string, eventTitle: string) {
    const job = this.jobs.get(jobId);
    if (!job) return;
    job.status = 'processing';

    const all = await this.participants.findByEvent(job.eventId);
    for (const participant of all) {
      const path = await this.certificates.generatePdf(participant as any, eventTitle);
      await this.participants.markGenerated(participant.id, path);
      job.completed += 1;
    }
    job.status = 'done';
  }

  getStatus(jobId: string): JobState {
    const job = this.jobs.get(jobId);
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }
}
