import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import {
  ApprovalService,
  Trip,
  ApprovalQueueItem,
  ApprovalQueueResponse,
  mapApprovalQueueItemToTrip,
  hasApprovalTripPrice,
  formatApprovalTripPrice,
} from '../../../services/approval.service';
import { extractApprovalRequestErrorMessage } from '../../../models/approval-request.model';
import { SnackbarService } from '../../../../../../shared/components/snackbar/snackbar.service';
import { Subject, takeUntil } from 'rxjs';
import { RoutingUtil } from '../../../../../booking-trip/utils/routing.util';
import { BookingInvoiceDownloadService } from '../../../../../my-trips-feature/services/api/booking-invoice-download.service';

@Component({
  selector: 'app-existing-trip',
  standalone: true,
  imports: [TranslateModule, NoDataComponent],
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

  private readonly approvalService = inject(ApprovalService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingInvoiceDownload = inject(BookingInvoiceDownloadService);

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
            extractApprovalRequestErrorMessage(err, 'Failed to load existing trips')
          );
          this.loading.set(false);
        }
      });
  }

  private transformToLegacyFormat(items: ApprovalQueueItem[]): void {
    const trips: Trip[] = items.map((item) => mapApprovalQueueItemToTrip(item, 'existing'));
    this.trips.set(trips);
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

  onDownloadTicket(trip: Trip): void {
    const item = this.approvalQueueItems().find((queueItem) => queueItem.trip_id === trip.trip_id);
    const bookingId = Number(item?.booking_id || trip.trip_id);
    const serviceType = (item?.metadata?.service_type || trip.type || '').toLowerCase();

    if (!Number.isFinite(bookingId) || bookingId <= 0) {
      this.snackbarService.error('Ticket is not available');
      return;
    }

    if (serviceType === 'flight' || serviceType === 'airline') {
      window.open(this.routingUtil.buildRoute(`flights/e-ticket/${bookingId}`), '_blank');
      return;
    }

    if (serviceType === 'train') {
      window.open(this.routingUtil.buildRoute(`trains/e-ticket/${bookingId}`), '_blank');
      return;
    }

    const invoiceServiceType = this.invoiceServiceType(serviceType);
    if (!invoiceServiceType) {
      this.snackbarService.error('Ticket is not available');
      return;
    }

    this.bookingInvoiceDownload
      .download({ tripId: bookingId, serviceType: invoiceServiceType })
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  private invoiceServiceType(serviceType: string): string {
    const types: Record<string, string> = {
      flight: 'flights',
      flights: 'flights',
      hotel: 'hotels',
      hotels: 'hotels',
      car_rental: 'cabs',
      transfer: 'cabs',
      cab: 'cabs',
      cabs: 'cabs',
      cruise: 'cruise',
      visa: 'visa',
      visas: 'visa',
      insurance: 'insurance',
      holidays: 'holidays',
      holiday: 'holidays',
      holiday_package: 'holiday_packages',
      holiday_packages: 'holiday_packages',
      esim: 'esim',
      excursion: 'excursion',
    };
    return types[serviceType] ?? serviceType;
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

  readonly hasTripPrice = hasApprovalTripPrice;
  readonly formatTripPrice = formatApprovalTripPrice;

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

  getCostCenter(trip: Trip): string {
    const queueItem = this.approvalQueueItems().find(item => item.trip_id === trip.trip_id);
    return queueItem?.metadata.cost_center || '';
  }
}
