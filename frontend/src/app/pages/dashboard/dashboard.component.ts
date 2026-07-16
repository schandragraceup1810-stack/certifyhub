import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { CertEvent } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);

  events = signal<CertEvent[]>([]);
  title = '';
  description = '';
  error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.listEvents().subscribe((events) => this.events.set(events));
  }

  create(): void {
    this.error.set('');
    this.api.createEvent(this.title, this.description).subscribe({
      next: () => {
        this.title = '';
        this.description = '';
        this.load();
      },
      error: (err) => this.error.set(err.error?.message ?? 'Could not create event'),
    });
  }

  remove(id: number): void {
    if (!confirm('Delete this event and all its participants?')) return;
    this.api.deleteEvent(id).subscribe(() => this.load());
  }
}
