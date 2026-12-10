import { computed, inject, Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize, Subscription } from 'rxjs';
import { ConciergeService } from '../../api/concierge.service';
import { getConciergeQueueStatusFilterOptions } from '../../utils/concierge-queue-status';
import { ConciergeMetaStore } from '../state/concierge-meta.store';

@Injectable({
  providedIn: 'root',
})
export class ConciergeMetaFacade {
  private readonly api = inject(ConciergeService);
  private readonly store = inject(ConciergeMetaStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private langSub: Subscription | null = null;

  private readonly _statusOptions = signal(this.buildStatusOptions());

  readonly meta = this.store.meta;
  readonly loading = this.store.loading;

  readonly serviceTypeOptions = computed(() => this.store.meta()?.service_types ?? []);
  readonly statusOptions = this._statusOptions.asReadonly();
  readonly tripModes = computed(() => this.store.meta()?.trip_modes ?? []);
  readonly existingActions = computed(() => this.store.meta()?.existing_actions ?? []);

  loadMeta(): void {
    this.ensureLangSubscription();

    if (this.store.meta()) {
      return;
    }

    this.store.setLoading(true);
    this.api
      .getMeta()
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setMeta(response.data ?? null);
        },
        error: (err) => {
          this.toastr.error(
            err?.error?.message || 'Failed to load concierge options',
            this.translate.instant('ERROR') || 'Error',
          );
        },
      });
  }

  private ensureLangSubscription(): void {
    if (this.langSub) {
      return;
    }
    this._statusOptions.set(this.buildStatusOptions());
    this.langSub = this.translate.onLangChange.subscribe(() => {
      this._statusOptions.set(this.buildStatusOptions());
    });
  }

  private buildStatusOptions(): { value: string; label: string }[] {
    return getConciergeQueueStatusFilterOptions((key) => this.translate.instant(key));
  }
}
