import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export const API_BASE = 'http://localhost:3000';

interface JwtPayload {
  sub: number;
  email: string;
  role: 'ADMIN' | 'STAFF';
  exp: number;
}

const TOKEN_KEY = 'certifyhub_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Reactive current-user state, read by guards and components. */
  readonly user = signal<JwtPayload | null>(this.decode(localStorage.getItem(TOKEN_KEY)));

  constructor(private http: HttpClient) {}

  register(email: string, password: string, role: 'ADMIN' | 'STAFF'): Observable<unknown> {
    return this.http.post(`${API_BASE}/auth/register`, { email, password, role });
  }

  login(email: string, password: string): Observable<{ accessToken: string }> {
    return this.http
      .post<{ accessToken: string }>(`${API_BASE}/auth/login`, { email, password })
      .pipe(
        tap(({ accessToken }) => {
          localStorage.setItem(TOKEN_KEY, accessToken);
          this.user.set(this.decode(accessToken));
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAdmin(): boolean {
    return this.user()?.role === 'ADMIN';
  }

  private decode(token: string | null): JwtPayload | null {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1])) as JwtPayload;
      if (payload.exp * 1000 < Date.now()) return null;
      return payload;
    } catch {
      return null;
    }
  }
}
