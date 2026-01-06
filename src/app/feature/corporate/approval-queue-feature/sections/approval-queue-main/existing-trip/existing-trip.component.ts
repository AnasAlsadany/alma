import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { ApprovalService, Trip, ApprovalQueueItem, ApprovalQueueResponse } from '../../../services/approval.service';
import { SnackbarService } from '../../../../../../shared/components/snackbar/snackbar.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-existing-trip',
  standalone: true,
  imports: [CommonModule, TranslateModule, NoDataComponent],
  templateUrl: './existing-trip.component.html',
  styleUrl: './existing-trip.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExistingTripComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  trips = signal<Trip[]>([]);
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
    this.loadExistingTrips();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadExistingTrips(): void {
    this.loading.set(true);
    this.approvalService.getApprovalQueue({
      status: 'approved',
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
          this.snackbarService.error('Failed to load existing trips');
          this.loading.set(false);
        }
      });
  }

  private transformToLegacyFormat(items: ApprovalQueueItem[]): void {
    const trips: Trip[] = items.map(item => {
      const metadata = item.metadata;
      const serviceType = metadata.service_type;

      // Extract route information for flights/trains
      let from: string | undefined;
      let to: string | undefined;

      if (serviceType === 'flight' || serviceType === 'train') {
        if ((metadata as any).departure_airport_code && (metadata as any).arrival_airport_code) {
          from = `${(metadata as any).departure_city || ''} (${(metadata as any).departure_airport_code})`.trim();
          to = `${(metadata as any).arrival_city || ''} (${(metadata as any).arrival_airport_code})`.trim();
        } else if (metadata.trip_name) {
          const routeMatch = metadata.trip_name.match(/(.+?)\s*→\s*(.+)/);
          if (routeMatch) {
            from = routeMatch[1].trim();
            to = routeMatch[2].trim();
          }
        }
      }

      return {
        trip_id: item.trip_id,
        type: this.mapServiceType(serviceType),
        provider: metadata.trip_name || serviceType,
        location: metadata.trip_name,
        from: from || (metadata.departure_date ? this.formatDate(metadata.departure_date) : undefined),
        to: to || (metadata.return_date ? this.formatDate(metadata.return_date) : undefined),
        departure_date: metadata.departure_date,
        return_date: metadata.return_date,
        check_in: metadata.departure_date,
        check_out: metadata.return_date,
        start_date: metadata.departure_date,
        end_date: metadata.return_date,
        booked_on: item.approved_at || item.created_at,
        requested_on: item.created_at,
        fare_class: (metadata as any).fare_class || (metadata as any).class || (metadata as any).fareClass,
        meal_plan: (metadata as any).meal_plan || (metadata as any).mealPlan,
        visa_type: (metadata as any).visa_type || (metadata as any).visaType,
        visa_plan: (metadata as any).visa_plan || (metadata as any).visaPlan,
        insurance_type: (metadata as any).insurance_type || (metadata as any).insuranceType,
        pickup_location: (metadata as any).pickup_location || (metadata as any).pickupLocation,
        rating: (metadata as any).rating,
        price: {
          amount: metadata.total_cost,
          currency: metadata.currency
        },
        status: 'existing'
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
      'insurance': 'Insurance',
      'cruise': 'Cruise',
      'holidays': 'Holidays',
      'esim': 'eSIM',
      'excursion': 'Excursion'
    };
    return typeMap[serviceType] || serviceType;
  }

  getServiceType(trip: Trip): string {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    return queueItem?.metadata?.service_type || '';
  }

  getMetadata(trip: Trip): any {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    return queueItem?.metadata || {};
  }

  isFlight(trip: Trip): boolean {
    return this.getServiceType(trip) === 'flight';
  }

  isHotel(trip: Trip): boolean {
    return this.getServiceType(trip) === 'hotel';
  }

  isCarRental(trip: Trip): boolean {
    return this.getServiceType(trip) === 'car_rental' || this.getServiceType(trip) === 'transfer';
  }

  isVisa(trip: Trip): boolean {
    return this.getServiceType(trip) === 'visa';
  }

  isInsurance(trip: Trip): boolean {
    return this.getServiceType(trip) === 'insurance';
  }

  isCruise(trip: Trip): boolean {
    return this.getServiceType(trip) === 'cruise';
  }

  isHolidays(trip: Trip): boolean {
    return this.getServiceType(trip) === 'holidays';
  }

  isEsim(trip: Trip): boolean {
    return this.getServiceType(trip) === 'esim';
  }

  isExcursion(trip: Trip): boolean {
    return this.getServiceType(trip) === 'excursion';
  }

  isTrain(trip: Trip): boolean {
    return this.getServiceType(trip) === 'train';
  }

  onViewDetails(trip: Trip): void {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    if (queueItem) {
      this.router.navigate(['/corporate/approval-queue/review-booking-details', queueItem.id]);
    } else {
      this.router.navigate(['/corporate/approval-queue/review-booking-details', trip.trip_id]);
    }
  }

  onDownloadTicket(trip: Trip): void {
    // TODO: Implement download ticket functionality
    this.snackbarService.success('Ticket download started');
    // Example: window.open(`/api/trips/${trip.trip_id}/ticket`, '_blank');
  }

  onDownloadInvoice(trip: Trip): void {
    // TODO: Implement download invoice functionality
    this.snackbarService.success('Invoice download started');
    // Example: window.open(`/api/trips/${trip.trip_id}/invoice`, '_blank');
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

  getTripName(trip: Trip): string {
    if (trip.type === 'Flight' && trip.from && trip.to) {
      return `${trip.from} → ${trip.to}`;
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

  getActionType(trip: Trip): 'ticket' | 'invoice' {
    return trip.type === 'Flight' ? 'ticket' : 'invoice';
  }

  getCostCenter(trip: Trip): string {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    return queueItem?.metadata.cost_center || '';
  }
}
