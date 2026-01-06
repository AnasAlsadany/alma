import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { ApprovalService, Trip, ApprovalQueueItem, ApprovalQueueResponse } from '../../../services/approval.service';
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
  imports: [CommonModule, TranslateModule, NoDataComponent],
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
  totalItems = signal<number>(0);
  lastPage = signal<number>(1);

  constructor(
    private router: Router,
    private approvalService: ApprovalService,
    private snackbarService: SnackbarService
  ) {}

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
      status: 'rejected',
      for_me: false,
      per_page: this.perPage(),
      page: this.currentPage()
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ApprovalQueueResponse) => {
          if (response.success && response.data) {
            this.approvalQueueItems.set(response.data.data);
            this.totalItems.set(response.data.total);
            this.lastPage.set(response.data.last_page);
            this.currentPage.set(response.data.current_page);

            // Transform API data to legacy format for template compatibility
            this.transformToLegacyFormat(response.data.data);
          }
          this.loading.set(false);
        },
        error: () => {
          this.snackbarService.error('Failed to load cancelled trips');
          this.loading.set(false);
        }
      });
  }

  private transformToLegacyFormat(items: ApprovalQueueItem[]): void {
    const trips: CancelledTrip[] = items.map(item => {
      // Extract rejection reason from histories if available
      let rejectionReason = item.requester_comments || 'No reason provided';
      if (item.histories && item.histories.length > 0) {
        const rejectionHistory = item.histories.find((h: any) => h.status === 'rejected' || h.action === 'reject');
        if (rejectionHistory && rejectionHistory.reason) {
          rejectionReason = rejectionHistory.reason;
        } else if (rejectionHistory && rejectionHistory.comments) {
          rejectionReason = rejectionHistory.comments;
        }
      }

      return {
        trip_id: item.trip_id,
        type: this.mapServiceType(item.metadata.service_type),
        provider: item.metadata.service_type,
        location: item.metadata.trip_name,
        from: item.metadata.departure_date ? this.formatDate(item.metadata.departure_date) : undefined,
        to: item.metadata.return_date ? this.formatDate(item.metadata.return_date) : undefined,
        departure_date: item.metadata.departure_date,
        return_date: item.metadata.return_date,
        start_date: item.metadata.departure_date,
        end_date: item.metadata.return_date,
        requested_on: item.created_at,
        price: {
          amount: item.metadata.total_cost,
          currency: item.metadata.currency
        },
        status: 'cancelled',
        cancellation_reason: rejectionReason,
        cancelled_on: item.rejected_at || item.updated_at,
        refund_amount: 0 // TODO: Get from API if available
      };
    });

    this.trips.set(trips);
  }

  private mapServiceType(serviceType: string): string {
    const typeMap: { [key: string]: string } = {
      'transfer': 'Car Rental',
      'hotel': 'Hotel',
      'flight': 'Flight',
      'car_rental': 'Car Rental',
      'train': 'Train',
      'visa': 'Visa',
      'insurance': 'Insurance'
    };
    return typeMap[serviceType] || serviceType;
  }

  onViewDetails(trip: CancelledTrip): void {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    if (queueItem) {
      this.router.navigate(['/corporate/approval-queue/canceled-booking-details', queueItem.id]);
    } else {
      this.router.navigate(['/corporate/approval-queue/canceled-booking-details', trip.trip_id]);
    }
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

  formatCurrency(amount?: number, currency: string = 'SAR'): string {
    if (!amount) return '';
    return `${currency} ${amount.toLocaleString()}`;
  }

  getCostCenter(trip: CancelledTrip): string {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    return queueItem?.metadata.cost_center || '';
  }
}
