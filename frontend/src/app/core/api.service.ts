import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from './auth.service';
import { CertEvent, CertificateLookup, Job, Participant } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  listEvents(): Observable<CertEvent[]> {
    return this.http.get<CertEvent[]>(`${API_BASE}/events`);
  }

  createEvent(title: string, description: string): Observable<CertEvent> {
    return this.http.post<CertEvent>(`${API_BASE}/events`, { title, description });
  }

  deleteEvent(id: number): Observable<unknown> {
    return this.http.delete(`${API_BASE}/events/${id}`);
  }

  getEvent(id: number): Observable<CertEvent> {
    return this.http.get<CertEvent>(`${API_BASE}/events/${id}`);
  }

  listParticipants(eventId: number): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${API_BASE}/events/${eventId}/participants`);
  }

  addParticipants(
    eventId: number,
    participants: { name: string; email: string }[],
  ): Observable<Participant[]> {
    return this.http.post<Participant[]>(`${API_BASE}/events/${eventId}/participants`, {
      participants,
    });
  }

  startGeneration(eventId: number): Observable<Job> {
    return this.http.post<Job>(`${API_BASE}/events/${eventId}/generate`, {});
  }

  getJobStatus(jobId: string): Observable<Job> {
    return this.http.get<Job>(`${API_BASE}/jobs/${jobId}`);
  }

  lookupCertificate(code: string): Observable<CertificateLookup> {
    return this.http.get<CertificateLookup>(`${API_BASE}/certificates/${code}`);
  }

  downloadUrl(code: string): string {
    return `${API_BASE}/certificates/${code}/download`;
  }
}
