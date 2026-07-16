export interface CertEvent {
  id: number;
  title: string;
  description: string;
  createdAt: string;
}

export interface Participant {
  id: number;
  name: string;
  email: string;
  code: string;
  certificateGeneratedAt: string | null;
  isExpired: boolean;
}

export type JobStatus = 'pending' | 'processing' | 'done' | 'failed';

export interface Job {
  jobId: string;
  eventId: number;
  total: number;
  completed: number;
  status: JobStatus;
  error?: string;
}

export interface CertificateLookup {
  name: string;
  code: string;
  ready: boolean;
  expired: boolean;
  generatedAt: string | null;
}
