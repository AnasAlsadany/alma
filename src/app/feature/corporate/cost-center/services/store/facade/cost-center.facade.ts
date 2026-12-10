import { inject, Injectable, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize, switchMap } from 'rxjs';
import { CostCenterService } from '../../api/cost-center.service';
import { extractCostCenterErrorMessage } from '../../../utils/cost-center-api-error.util';
import { CostCenterStore } from '../state/cost-center.store';

@Injectable({
  providedIn: 'root',
})
export class CostCenterFacade implements OnDestroy {
  private readonly api = inject(CostCenterService);
  private readonly store = inject(CostCenterStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly load$ = new Subject<void>();
  private readonly search$ = new Subject<string>();
  private loadSubscription?: Subscription;

  readonly items = this.store.items;
  readonly pagination = this.store.pagination;
  readonly loading = this.store.loading;
  readonly searchTerm = this.store.search;
  readonly perPage = this.store.perPage;
  readonly page = this.store.page;

  constructor() {
    this.loadSubscription = this.load$
      .pipe(
        debounceTime(0),
        switchMap(() => {
          this.store.setLoading(true);
          return this.api
            .getCostCenters({
              per_page: this.store.perPage(),
              search: this.store.search(),
              page: this.store.page(),
            })
            .pipe(finalize(() => this.store.setLoading(false)));
        }),
      )
      .subscribe({
        next: (response) => {
          this.store.setItems(response.data ?? []);
          this.store.setPagination(response.pagination ?? null);
        },
        error: (err) => {
          this.showErrorToast(
            extractCostCenterErrorMessage(err, 'Failed to load cost centers'),
          );
          this.store.setItems([]);
          this.store.setPagination(null);
        },
      });

    this.search$
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((term) => {
        this.store.setSearch(term);
        this.store.setPage(1);
        this.load();
      });
  }

  ngOnDestroy(): void {
    this.loadSubscription?.unsubscribe();
  }

  load(): void {
    this.load$.next();
  }

  setSearch(term: string): void {
    this.store.setSearch(term);
    this.search$.next(term);
  }

  setPage(page: number): void {
    this.store.setPage(page);
    this.load();
  }

  setPerPage(perPage: number): void {
    this.store.setPerPage(perPage);
    this.store.setPage(1);
    this.load();
  }

  delete(id: number | string): void {
    this.store.setLoading(true);
    this.api
      .deleteCostCenter(id)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('COST_CENTER_DELETED_SUCCESSFULLY') ||
              'Cost center deleted successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          this.load();
        },
        error: (err) => {
          this.showErrorToast(
            extractCostCenterErrorMessage(err, 'Failed to delete cost center'),
          );
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
