import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { CertificateLookup } from '../../core/models';

@Component({
  selector: 'app-verify',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './verify.component.html',
})
export class VerifyComponent {
  private api = inject(ApiService);

  code = '';
  result = signal<CertificateLookup | null>(null);
  notFound = signal(false);

  lookup(): void {
    this.notFound.set(false);
    this.result.set(null);
    this.api.lookupCertificate(this.code.trim()).subscribe({
      next: (r) => this.result.set(r),
      error: () => this.notFound.set(true),
    });
  }

  downloadUrl(): string {
    return this.api.downloadUrl(this.code.trim());
  }
}
