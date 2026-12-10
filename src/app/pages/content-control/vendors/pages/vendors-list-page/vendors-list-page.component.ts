import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { catchError, finalize, of } from 'rxjs';
import { ErrorHandlerService } from 'core/services/error-handler.service';
import { VendorsState } from '../../state/vendors.state';
import type { VendorStatusFilter } from '../../state/vendors.state';
import type { VendorServiceCard } from '../../../models/content-control.models';
import type { ActionMenuItem } from 'shared/components/action-menu/action-menu.model';
import { VendorFilterComponent } from '../../components/vendor-filter/vendor-filter.component';
import { ContentCardComponent } from '../../../components/content-card/content-card.component';
import { ContentEmptyStateComponent } from '../../../components/content-empty-state/content-empty-state.component';
import { ConfirmCardComponent } from 'shared/components/cards/confirm-card/confirm-card.component';

@Component({
  selector: 'app-vendors-list-page',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    VendorFilterComponent,
    ContentCardComponent,
    ContentEmptyStateComponent,
    ConfirmCardComponent,
  ],
  templateUrl: './vendors-list-page.component.html',
  styleUrl: './vendors-list-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VendorsListPageComponent implements OnInit {
  private readonly state = inject(VendorsState);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly translate = inject(TranslateService);

  readonly vendorServices = this.state.vendorServices;
  readonly searchTerm = this.state.searchTerm;
  readonly statusFilter = this.state.statusFilter;
  readonly isEmpty = this.state.isEmpty;
  readonly loading = this.state.loading;
  readonly loaded = this.state.loaded;

  readonly unassignTarget = signal<VendorServiceCard | null>(null);
  readonly deleting = signal(false);

  readonly vendorActions: ActionMenuItem[] = [
    { action: 'unassign', label: 'VENDORS.ACTION_UNASSIGN', icon: ' ' },
  ];

  ngOnInit(): void {
    this.state.ensureLoaded();
  }

  onAddVendor(): void {
    this.router.navigate(['add'], { relativeTo: this.route });
  }

  onSearchChange(term: string): void {
    this.state.setSearchTerm(term);
  }

  onStatusChange(filter: VendorStatusFilter): void {
    this.state.setStatusFilter(filter);
  }

  onVendorAction(action: string, item: VendorServiceCard): void {
    if (action === 'edit') {
      this.router.navigate([item.id, 'edit'], { relativeTo: this.route });
    } else if (action === 'unassign') {
      this.unassignTarget.set(item);
    }
  }

  onViewDetails(item: VendorServiceCard): void {
    this.router.navigate([item.id], { relativeTo: this.route });
  }

  onUnassignCancel(): void {
    this.unassignTarget.set(null);
  }

  onUnassignConfirm(): void {
    const target = this.unassignTarget();
    if (!target || this.deleting()) return;

    this.deleting.set(true);

    this.state
      .deleteVendorService(target.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => {
          this.errorHandler.handleError(error, 'delete-vendor-service');
          return of(undefined);
        }),
        finalize(() => {
          this.deleting.set(false);
          this.unassignTarget.set(null);
        }),
      )
      .subscribe();
  }

  get unassignTitle(): string {
    return this.translate.instant('VENDORS.UNASSIGN_CONFIRM_TITLE');
  }

  get unassignDescription(): string {
    const name = this.unassignTarget()?.displayName ?? '';
    return this.translate.instant('VENDORS.UNASSIGN_CONFIRM_DESC', { name });
  }

  trackByVendorServiceId(_index: number, item: VendorServiceCard): number {
    return item.id;
  }
}
