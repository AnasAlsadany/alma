import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, Observable, of, tap } from 'rxjs';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { DelegatedAccessService } from 'src/app/feature/delegated-access/delegated-access.service';
import { ConciergeService } from '../../api/concierge.service';
import type {
  ApiResponse,
  ConciergeRequest,
  CreateConciergeRequest,
} from '../../models/concierge-api.model';
import { ConciergeCreateStore } from '../state/concierge-create.store';
import { extractApiErrorMessage } from 'src/app/feature/booking-trip/components/home-search/concierge-search-tab/services/utils/http-error.util';

@Injectable({
  providedIn: 'root',
})
export class ConciergeCreateFacade {
  private readonly api = inject(ConciergeService);
  private readonly store = inject(ConciergeCreateStore);
  private readonly authService = inject(AuthService);
  private readonly delegated = inject(DelegatedAccessService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly travelers = this.store.travelers;
  readonly loading = this.store.loading;
  readonly submitting = this.store.submitting;

  loadTravelers(search?: string): void {
    this.store.setLoading(true);
    this.api
      .getTravelers(search)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setTravelers(response.data ?? []);
        },
        error: (err) => {
          this.store.setTravelers([]);
          this.toastr.error(
            err?.error?.message || 'Failed to load travelers',
            this.translate.instant('ERROR') || 'Error',
          );
        },
      });
  }

  create(body: CreateConciergeRequest | FormData): Observable<ApiResponse<ConciergeRequest> | null> {
    this.store.setSubmitting(true);
    return this.api.createRequest(body).pipe(
      finalize(() => this.store.setSubmitting(false)),
      tap((response) => {
        this.toastr.success(
          response.message || 'Request created',
          this.translate.instant('SUCCESS') || 'Success',
        );
        if (response.data?.id) {
          this.navigateToDetail(response.data.id);
        }
      }),
      catchError((err) => {
        this.toastr.error(
          extractApiErrorMessage(err, 'Failed to create request'),
          this.translate.instant('ERROR') || 'Error',
          { enableHtml: true },
        );
        return of(null);
      }),
    );
  }

  private navigateToDetail(requestId: number): void {
    const role = this.authService.getCurrentUser()?.role;
    if (role === 'corporate_admin' || this.delegated.managesCorporate()) {
      this.router.navigate(['/corporate/concierge-chat-details', requestId]);
    } else if (role === 'employee') {
      this.router.navigate(['/staff/concierge-chat-details', requestId]);
    } else {
      this.router.navigate(['/alma/concierge-chat-details', requestId]);
    }
  }
}
