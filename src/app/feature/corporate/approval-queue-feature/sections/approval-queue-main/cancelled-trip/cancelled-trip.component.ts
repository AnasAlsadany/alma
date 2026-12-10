import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import {
  ApprovalService,
  Trip,
  ApprovalQueueItem,
  ApprovalQueueResponse,
  CANCELLED_APPROVAL_QUEUE_STATUSES,
  mapApprovalQueueItemToTrip,
  hasApprovalTripPrice,
  formatApprovalTripPrice,
} from '../../../services/approval.service';
import { extractApprovalRequestErrorMessage } from '../../../models/approval-request.model';
import { SnackbarService } from '../../../../../../shared/components/snackbar/snackbar.service';
import { Subject, takeUntil } from 'rxjs';

interface CancelledTrip extends Trip {
  cancellation_reason?: string;
  cancelled_on?: string;
  refund_amount?: number;
}

@Component({
  selector: 'app-cancelled-trip',
  standalone: true,
  imports: [TranslateModule, NoDataComponent],
  templateUrl: './cancelled-trip.component.html',
  styleUrl: './cancelled-trip.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CancelledTripComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  trips = signal<CancelledTrip[]>([]);
  approvalQueueItems = signal<ApprovalQueueItem[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  perPage = signal<number>(15);

  private readonly approvalService = inject(ApprovalService);
  private readonly snackbarService = inject(SnackbarService);

  ngOnInit(): void {
    this.loadCancelledTrips();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCancelledTrips(): void {
    this.loading.set(true);
    this.approvalService.getApprovalQueue({
      status: CANCELLED_APPROVAL_QUEUE_STATUSES,
      per_page: this.perPage(),
      page: this.currentPage()
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApprovalQueueResponse) => {
          if (response.success && response.data) {
            this.approvalQueueItems.set(response.data.data);
            this.currentPage.set(response.data.current_page);

            this.transformToLegacyFormat(response.data.data);
          }
          this.loading.set(false);
        },
        error: (err) => {
          this.snackbarService.error(
            extractApprovalRequestErrorMessage(err, 'Failed to load cancelled trips')
          );
          this.loading.set(false);
        }
      });
  }

  private transformToLegacyFormat(items: ApprovalQueueItem[]): void {
    const trips: CancelledTrip[] = items.map((item) => {
      let rejectionReason = item.requester_comments || 'No reason provided';
      if (item.histories?.length) {
        const rejectionHistory = item.histories.find(
          (h) =>
            (h as { status?: string; action?: string }).status === 'rejected' ||
            (h as { action?: string }).action === 'reject'
        ) as { reason?: string; comments?: string } | undefined;
        if (rejectionHistory?.reason) {
          rejectionReason = rejectionHistory.reason;
        } else if (rejectionHistory?.comments) {
          rejectionReason = rejectionHistory.comments;
        }
      }

      return {
        ...mapApprovalQueueItemToTrip(item, item.status === 'rejected' ? 'rejected' : 'cancelled'),
        cancellation_reason: rejectionReason,
        cancelled_on: item.rejected_at || item.updated_at,
        refund_amount: 0,
      };
    });

    this.trips.set(trips);
  }

  getTripIcon(type: string): string {
    const iconMap: { [key: string]: string } = {
      'Flight': 'fas fa-plane',
      'Hotel': 'fas fa-hotel',
      'Car Rental': 'fas fa-car',
      'Train': 'fas fa-train',
      'Visa': 'fas fa-passport',
      'Insurance': 'fas fa-shield-alt',
      'Package': 'fas fa-suitcase',
      'Cruise': 'fas fa-ship',
      'Activity': 'fas fa-hiking'
    };
    return iconMap[type] || 'fas fa-map-marked-alt';
  }

  getTripName(trip: CancelledTrip): string {
    if (trip.type === 'Flight' && trip.from && trip.to) {
      return `${trip.from} → ${trip.to}`;
    }
    if (trip.type === 'Cruise' && trip.provider) {
      return trip.provider;
    }
    if (trip.type === 'Hotel' && trip.provider) {
      return trip.provider;
    }
    if (trip.type === 'Car Rental' && trip.pickup_location) {
      return trip.pickup_location;
    }
    return trip.provider || trip.type;
  }

  getRequesterName(): string {
    const items = this.approvalQueueItems();
    if (items.length > 0) {
      return items[0].requester?.name || '';
    }
    return '';
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  readonly hasTripPrice = hasApprovalTripPrice;
  readonly formatTripPrice = formatApprovalTripPrice;

  formatCurrency(amount?: number, currency: string = 'SAR'): string {
    if (amount == null || !Number.isFinite(Number(amount))) {
      return '';
    }
    return `${currency} ${Number(amount).toLocaleString()}`;
  }

  getCostCenter(trip: CancelledTrip): string {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    return queueItem?.metadata.cost_center || '';
  }
}
