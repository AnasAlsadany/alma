import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import {
  ApprovalService,
  ApprovalQueueItem,
  ApprovalQueueResponse,
  PENDING_APPROVAL_QUEUE_STATUSES,
  buildApprovalDataFromItems,
  hasApprovalTripPrice,
  formatApprovalTripPrice,
} from '../../../services/approval.service';
import { extractApprovalRequestErrorMessage } from '../../../models/approval-request.model';
import { Subject, takeUntil } from 'rxjs';
import { SnackbarService } from '../../../../../../shared/components/snackbar/snackbar.service';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs';

interface Trip {
  trip_id: string;
  type: string;
  provider: string;
  from?: string;
  to?: string;
  location?: string;
  departure_date?: string;
  check_in?: string;
  check_out?: string;
  applied_on?: string;
  booked_on?: string;
  start_date?: string;
  end_date?: string;
  arrival_date?: string;
  requested_on: string;
  fare_class?: string;
  meal_plan?: string;
  visa_type?: string;
  visa_plan?: string;
  duration_days?: number;
  insurance_type?: string;
  destination?: string;
  plan_type?: string;
  data_type?: string;
  pickup_location?: string;
  rating?: number;
  ship_name?: string;
  room_category?: string;
  excursion_type?: string;
  price?: {
    amount: number;
    currency: string;
  };
  status: string;
}

interface ApprovalData {
  employee: {
    name: string;
    employee_id: string;
    companions: number;
    department: string;
  };
  trips: Trip[];
  policy: {
    note: string;
  };
}

@Component({
  selector: 'app-new-trip',
  imports: [TranslateModule, FormsModule, TextareaInputComponent],
  templateUrl: './new-trip.component.html',
  styleUrl: './new-trip.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class NewTripComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  approvalData = signal<ApprovalData | null>(null);
  approvalQueueItems = signal<ApprovalQueueItem[]>([]);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  perPage = signal<number>(15);
  showRejectDialog = signal<boolean>(false);
  rejectReason = signal<string>('');
  selectedTripForRejection = signal<Trip | null>(null);
  rejectReasonError = signal<boolean>(false);

  private readonly approvalService = inject(ApprovalService);
  private readonly snackbarService = inject(SnackbarService);

  ngOnInit(): void {
    this.loadApprovalQueue();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadApprovalQueue(): void {
    this.loading.set(true);
    this.approvalService.getApprovalQueue({
      status: PENDING_APPROVAL_QUEUE_STATUSES,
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
            extractApprovalRequestErrorMessage(err, 'Failed to load approval queue')
          );
          this.loading.set(false);
        }
      });
  }

  private transformToLegacyFormat(items: ApprovalQueueItem[]): void {
    this.approvalData.set(buildApprovalDataFromItems(items));
  }

  getServiceType(trip: Trip): string {
    const queueItem = this.approvalQueueItems().find((item: ApprovalQueueItem) => item.trip_id === trip.trip_id);
    return queueItem?.metadata?.service_type || '';
  }

  isFlight(trip: Trip): boolean {
    const serviceType = this.getServiceType(trip);
    return serviceType === 'flight' || serviceType === 'airline';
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

  onApprove(trip: Trip): void {
    const queueItem = this.approvalQueueItems().find((item: ApprovalQueueItem) => item.trip_id === trip.trip_id);
    if (!queueItem) {
      this.snackbarService.error('Approval item not found');
      return;
    }

    this.approvalService.approveTrip(queueItem.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success('Trip approved successfully');
          this.removeTrip(trip);

          this.loadApprovalQueue();
        },
        error: (err) => {
          this.snackbarService.error(
            extractApprovalRequestErrorMessage(err, 'Failed to approve trip')
          );
        }
      });
  }

  onDecline(trip: Trip): void {
    this.selectedTripForRejection.set(trip);
    this.rejectReason.set('');
    this.rejectReasonError.set(false);
    this.showRejectDialog.set(true);
  }

  confirmReject(): void {
    if (!this.rejectReason().trim()) {
      this.rejectReasonError.set(true);
      return;
    }

    const selectedTrip = this.selectedTripForRejection();
    if (!selectedTrip) {
      this.snackbarService.error('Approval item not found');
      this.closeRejectDialog();
      return;
    }

    const queueItem = this.approvalQueueItems().find((item: ApprovalQueueItem) => item.trip_id === selectedTrip.trip_id);
    if (!queueItem) {
      this.snackbarService.error('Approval item not found');
      this.closeRejectDialog();
      return;
    }

    this.approvalService.declineTrip(queueItem.id, this.rejectReason().trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success('Trip rejected successfully');
          this.removeTrip(selectedTrip);
          this.closeRejectDialog();

          this.loadApprovalQueue();
        },
        error: (err) => {
          this.snackbarService.error(
            extractApprovalRequestErrorMessage(err, 'Failed to reject trip')
          );
        }
      });
  }

  closeRejectDialog(): void {
    this.showRejectDialog.set(false);
    this.selectedTripForRejection.set(null);
    this.rejectReason.set('');
    this.rejectReasonError.set(false);
  }

  private removeTrip(trip: Trip): void {
    const currentData = this.approvalData();
    if (currentData) {
      this.approvalData.set({
        ...currentData,
        trips: currentData.trips.filter(t => t.trip_id !== trip.trip_id || t.type !== trip.type)
      });
    }
    this.approvalQueueItems.update(items => items.filter(item => item.trip_id !== trip.trip_id));
  }

  getTripIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'flight': 'fas fa-plane',
      'hotel': 'fas fa-bed',
      'car_rental': 'fas fa-car',
      'visa': 'fas fa-passport',
      'insurance': 'fas fa-shield-alt',
      'holidays': 'fas fa-umbrella-beach',
      'cruise': 'fas fa-ship',
      'esim': 'fas fa-mobile-alt',
      'excursion': 'fas fa-map-marked-alt' ,
      'train': 'fas fa-train'
    };
    return icons[type] || 'fas fa-question';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  getRequesterName(): string {
    const data = this.approvalData();
    if (!data) return '';
    const { name, companions } = data.employee;
    return companions > 0 ? `${name} + ${companions} ` : name;
  }

  readonly hasTripPrice = hasApprovalTripPrice;
  readonly formatTripPrice = formatApprovalTripPrice;

  getTripName(trip: Trip): string {
    if (trip.location) {
      return trip.location;
    }

    switch (trip.type) {
      case 'Flight':
        return trip.to?.split('(')[0].trim() || 'Travel';
      case 'Hotel':
        return trip.location?.split(',')[0] || 'Accommodation';
      case 'Vacation Package':
        return trip.destination || 'Vacation';
      case 'Cruise':
        return 'Cruise Trip';
      case 'Experience':
        return trip.location?.split(',')[0] || 'Experience';
      default:
        return trip.type;
    }
  }
}
