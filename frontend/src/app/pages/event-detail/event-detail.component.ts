import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { interval, switchMap, takeWhile } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { CertEvent, Job, Participant } from '../../core/models';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './event-detail.component.html',
})
export class EventDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  eventId = Number(this.route.snapshot.paramMap.get('id'));
  event = signal<CertEvent | null>(null);
  participants = signal<Participant[]>([]);
  bulkText = '';
  error = signal('');
  job = signal<Job | null>(null);

  ngOnInit(): void {
    this.api.getEvent(this.eventId).subscribe((e) => this.event.set(e));
    this.loadParticipants();
  }

  loadParticipants(): void {
    this.api.listParticipants(this.eventId).subscribe((p) => this.participants.set(p));
  }

  /** Parses "Name, email@example.com" — one participant per line. */
  addBulk(): void {
    this.error.set('');
    const rows = this.bulkText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, email] = line.split(',').map((s) => s.trim());
        return { name, email };
      });

    if (!rows.length || rows.some((r) => !r.name || !r.email)) {
      this.error.set('Each line must be "Name, email@example.com"');
      return;
    }

    this.api.addParticipants(this.eventId, rows).subscribe({
      next: () => {
        this.bulkText = '';
        this.loadParticipants();
      },
      error: (err) => this.error.set(err.error?.message ?? 'Could not add participants'),
    });
  }

  generate(): void {
    this.api.startGeneration(this.eventId).subscribe((job) => {
      this.job.set(job);
      interval(700)
        .pipe(
          switchMap(() => this.api.getJobStatus(job.jobId)),
          takeWhile((j) => j.status === 'pending' || j.status === 'processing', true),
        )
        .subscribe((j) => {
          this.job.set(j);
          if (j.status === 'done') this.loadParticipants();
        });
    });
  }

  downloadUrl(code: string): string {
    return this.api.downloadUrl(code);
  }

  progressPercent(): number {
    const j = this.job();
    if (!j || j.total === 0) return 0;
    return Math.round((j.completed / j.total) * 100);
  }
}
