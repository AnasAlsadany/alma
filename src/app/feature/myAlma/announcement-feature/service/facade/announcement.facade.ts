import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  Injector,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ToastrService } from 'ngx-toastr';
import { finalize, switchMap, tap } from 'rxjs';

import {
  AnnouncementFormPayload,
  AnnouncementListParams,
} from '../../models/announcement-api.model';
import { buildAnnouncementFormData } from '../../utils/announcement-form-data.util';
import { AnnouncementApiService } from '../api/announcement-api.service';
import { AnnouncementListState } from '../state/announcement-list.state';

@Injectable({
  providedIn: 'root',
})
export class AnnouncementFacade {
  private readonly api = inject(AnnouncementApiService);
  private readonly state = inject(AnnouncementListState);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  readonly items = this.state.items;
  readonly loading = this.state.loading;
  readonly saving = this.state.saving;
  readonly error = this.state.error;
  readonly meta = this.state.meta;
  readonly filters = this.state.filters;
  readonly pagination = this.state.pagination;

  readonly tab = signal<'all' | 'by_me'>('all');
  readonly searchQuery = signal('');
  readonly postedFrom = signal<string>('');
  readonly postedTo = signal<string>('');
  readonly statusFilter = signal<string>('');
  readonly typeFilter = signal<string>('');
  readonly page = signal(1);
  readonly perPage = signal(15);
  private readonly reloadNonce = signal(0);

  private listSubActive = false;

  readonly hasActiveFilters = computed(() => {
    return (
      !!this.searchQuery().trim() ||
      !!this.postedFrom() ||
      !!this.postedTo() ||
      !!this.statusFilter() ||
      !!this.typeFilter()
    );
  });

  readonly listParams = computed<AnnouncementListParams>(() => {
    void this.reloadNonce();
    return {
      tab: this.tab(),
      q: this.searchQuery().trim() || undefined,
      posted_from: this.postedFrom() || undefined,
      posted_to: this.postedTo() || undefined,
      status: (this.statusFilter() || undefined) as AnnouncementListParams['status'],
      type: (this.typeFilter() || undefined) as AnnouncementListParams['type'],
      page: this.page(),
      per_page: this.perPage(),
    };
  });

  constructor() {
    this.wireListLoader();
  }

  loadMeta(): void {
    if (this.state.meta()) return;
    this.api.getMeta().subscribe({
      next: (meta) => this.state.setMeta(meta),
      error: (error: unknown) => {
        this.toastr.error(this.backendErrorMessage(error));
      },
    });
  }

  loadFilters(): void {
    if (this.state.filters()) return;
    this.api.getFilters().subscribe({
      next: (filters) => this.state.setFilters(filters),
      error: (error: unknown) => {
        this.toastr.error(this.backendErrorMessage(error));
      },
    });
  }

  loadAnnouncements(): void {
    if (!this.listSubActive) {
      this.wireListLoader();
      return;
    }
    this.reloadNonce.update((n) => n + 1);
  }

  setTab(tab: 'all' | 'by_me'): void {
    this.tab.set(tab);
    this.page.set(1);
    this.ensureListLoader();
  }

  setSearch(q: string): void {
    this.searchQuery.set(q);
    this.page.set(1);
    this.ensureListLoader();
  }

  setDateRange(from: string, to: string): void {
    this.postedFrom.set(from);
    this.postedTo.set(to);
    this.page.set(1);
    this.ensureListLoader();
  }

  setPage(page: number): void {
    this.page.set(page);
    this.ensureListLoader();
  }

  create(payload: AnnouncementFormPayload, onSuccess?: () => void): void {
    this.state.setSaving(true);
    this.api
      .create(buildAnnouncementFormData(payload))
      .pipe(finalize(() => this.state.setSaving(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Announcement created successfully');
          this.loadAnnouncements();
          onSuccess?.();
        },
        error: (error: unknown) => {
          this.toastr.error(this.backendErrorMessage(error));
        },
      });
  }

  update(
    id: number,
    payload: AnnouncementFormPayload,
    onSuccess?: () => void,
  ): void {
    this.state.setSaving(true);
    this.api
      .update(id, buildAnnouncementFormData(payload))
      .pipe(finalize(() => this.state.setSaving(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Announcement updated successfully');
          this.loadAnnouncements();
          onSuccess?.();
        },
        error: (error: unknown) => {
          this.toastr.error(this.backendErrorMessage(error));
        },
      });
  }

  delete(id: number, onSuccess?: () => void): void {
    this.state.setSaving(true);
    this.api
      .delete(id)
      .pipe(finalize(() => this.state.setSaving(false)))
      .subscribe({
        next: () => {
          this.toastr.success('Announcement deleted successfully');
          this.loadAnnouncements();
          onSuccess?.();
        },
        error: (error: unknown) => {
          this.toastr.error(this.backendErrorMessage(error));
        },
      });
  }

  private ensureListLoader(): void {
    if (!this.listSubActive) {
      this.wireListLoader();
    }
  }

  private wireListLoader(): void {
    this.listSubActive = true;

    toObservable(this.listParams, { injector: this.injector })
      .pipe(
        tap(() => {
          this.state.setLoading(true);
          this.state.setError(null);
        }),
        switchMap((params) =>
          this.api.getAnnouncements(params).pipe(
            finalize(() => this.state.setLoading(false)),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ items, meta }) => {
          this.state.setItems(items);
          this.state.setPagination(meta);
        },
        error: (error: unknown) => {
          this.listSubActive = false;
          const message = this.backendErrorMessage(error);
          this.state.setError(message);
          this.toastr.error(message);
        },
      });
  }

  private backendErrorMessage(error: unknown): string {
    const err = error as {
      error?: { message?: string };
      message?: string;
    };
    return (
      err?.error?.message ||
      err?.message ||
      'Something went wrong'
    );
  }
}
