import { inject, Injectable, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize, Subscription } from 'rxjs';
import { RealtimeService } from 'src/app/core/services/realtime.service';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { ConciergeService } from '../../api/concierge.service';
import type {
  ConciergeListParams,
  ConciergeRealtimePayload,
} from '../../models/concierge-api.model';
import { ConciergeAlertSoundService } from '../../utils/concierge-alert-sound.service';
import { ConciergeListStore } from '../state/concierge-list.store';

@Injectable({
  providedIn: 'root',
})
export class ConciergeListFacade implements OnDestroy {
  private readonly api = inject(ConciergeService);
  private readonly store = inject(ConciergeListStore);
  private readonly realtime = inject(RealtimeService);
  private readonly authService = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly alertSound = inject(ConciergeAlertSoundService);

  private realtimeSubs: Subscription[] = [];
  private userChannel: string | null = null;

  readonly items = this.store.items;
  readonly pagination = this.store.pagination;
  readonly filters = this.store.filters;
  readonly loading = this.store.loading;

  load(): void {
    this.store.setLoading(true);
    this.api
      .getRequests(this.store.filters())
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setItems(response.data?.items ?? []);
          this.store.setPagination(response.data?.pagination ?? null);
        },
        error: (err) => {
          this.store.setItems([]);
          this.store.setPagination(null);
          this.toastr.error(
            err?.error?.message || 'Failed to load requests',
            this.translate.instant('ERROR') || 'Error',
          );
        },
      });
  }

  search(term: string): void {
    this.store.patchFilters({ search: term, page: 1 });
    this.load();
  }

  setFilter(key: keyof ConciergeListParams, value: string | number | undefined): void {
    this.store.patchFilters({ [key]: value || undefined, page: 1 });
    this.load();
  }

  setPage(page: number): void {
    this.store.patchFilters({ page });
    this.load();
  }

  setPerPage(per_page: number): void {
    this.store.patchFilters({ per_page, page: 1 });
    this.load();
  }

  startRealtime(): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId || this.realtimeSubs.length) {
      return;
    }

    this.userChannel = `concierge.user.${userId}`;
    this.realtimeSubs.push(
      this.realtime
        .listen<ConciergeRealtimePayload>(this.userChannel, 'concierge.request.created')
        .subscribe(() => this.load()),
      this.realtime
        .listen<ConciergeRealtimePayload>(this.userChannel, 'concierge.status.updated')
        .subscribe(() => this.load()),
      this.realtime
        .listen(this.userChannel, 'concierge.message.received')
        .subscribe(() => this.alertSound.play()),
    );
  }

  stopRealtime(): void {
    this.realtimeSubs.forEach((sub) => sub.unsubscribe());
    this.realtimeSubs = [];
    this.userChannel = null;
  }

  ngOnDestroy(): void {
    this.stopRealtime();
  }
}
