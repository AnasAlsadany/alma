import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../Auth/auth.service';
import { DelegatedAccessService } from '../delegated-access.service';

@Component({
  selector: 'app-delegated-banner',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './delegated-banner.component.html',
  styleUrl: './delegated-banner.component.css',
})
export class DelegatedBannerComponent {
  readonly delegated = inject(DelegatedAccessService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  exiting = false;

  readonly tmcName = computed(() => this.auth.getCurrentUser()?.name?.trim() || '');

  readonly tmcInitials = computed(() => {
    const parts = this.tmcName().split(/\s+/).filter(Boolean).slice(0, 2);
    return parts.map((part) => part.charAt(0).toUpperCase()).join('');
  });

  exit(): void {
    if (this.exiting) {
      return;
    }
    this.exiting = true;
    this.delegated.exit().subscribe({
      next: () => {
        this.exiting = false;
        this.router.navigate(['/staff/select-company']);
      },
      error: (error) => {
        this.exiting = false;
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.EXIT_FAILED'));
      },
    });
  }
}
