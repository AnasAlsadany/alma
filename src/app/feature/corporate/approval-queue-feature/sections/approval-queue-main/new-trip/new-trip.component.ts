import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApprovalService, ApprovalQueueItem, ApprovalQueueResponse } from '../../../services/approval.service';
import { Subject, takeUntil } from 'rxjs';
import { SnackbarService } from '../../../../../../shared/components/snackbar/snackbar.service';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs';
import { TranslationService } from '../../../../../../core/services/lang.service';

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
  price: {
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
  imports: [CommonModule, TranslateModule, FormsModule, TextareaInputComponent],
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
  totalItems = signal<number>(0);
  lastPage = signal<number>(1);
  showRejectDialog = signal<boolean>(false);
  rejectReason = signal<string>('');
  selectedTripForRejection = signal<Trip | null>(null);
  rejectReasonError = signal<boolean>(false);
  arLang = signal<boolean>(false);

  constructor(
    private router: Router,
    private approvalService: ApprovalService,
    private snackbarService: SnackbarService,
    private translationService: TranslationService
  ) {
    this.arLang.set(localStorage.getItem('app_lang') === 'ar');
  }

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
      status: 'pending',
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

            // Transform API data to legacy format for backward compatibility
            this.transformToLegacyFormat(response.data.data);
          }
          this.loading.set(false);
        },
        error: () => {
          this.snackbarService.error('Failed to load approval queue');
          this.loading.set(false);
        }
      });
  }

  private transformToLegacyFormat(items: ApprovalQueueItem[]): void {
    // Transform API response to legacy format for template compatibility
    const trips: Trip[] = items.map(item => {
      const metadata = item.metadata;
      const serviceType = metadata.service_type;

      // Extract route information for flights/trains
      let from: string | undefined;
      let to: string | undefined;

      // Try to extract airport codes or locations from trip_name or metadata
      if (serviceType === 'flight' || serviceType === 'train') {
        // For flights, try to parse route from metadata or trip_name
        if ((metadata as any).departure_airport_code && (metadata as any).arrival_airport_code) {
          from = `${(metadata as any).departure_city || ''} (${(metadata as any).departure_airport_code})`.trim();
          to = `${(metadata as any).arrival_city || ''} (${(metadata as any).arrival_airport_code})`.trim();
        } else if (metadata.trip_name) {
          // Try to parse from trip_name if it contains route info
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
        from: from || "Jeddah (JED)" ,
        to: to || "Riyadh (RIY)" ,
        departure_date: metadata.departure_date,
        return_date: metadata.return_date,
        check_in: metadata.departure_date,
        check_out: metadata.return_date,
        start_date: metadata.departure_date,
        end_date: metadata.return_date,
        applied_on: metadata.departure_date,
        booked_on: metadata.departure_date,
        requested_on: item.created_at,
        fare_class: (metadata as any).fare_class || (metadata as any).class || (metadata as any).fareClass,
        meal_plan: (metadata as any).meal_plan || (metadata as any).mealPlan,
        visa_type: (metadata as any).visa_type || (metadata as any).visaType,
        visa_plan: (metadata as any).visa_plan || (metadata as any).visaPlan,
        insurance_type: (metadata as any).insurance_type || (metadata as any).insuranceType,
        plan_type: (metadata as any).plan_type || (metadata as any).planType,
        data_type: (metadata as any).data_type || (metadata as any).dataType,
        pickup_location: (metadata as any).pickup_location || (metadata as any).pickupLocation,
        rating: (metadata as any).rating || 5 ,
        duration_days: (metadata as any).duration_days || (metadata as any).durationDays,
        ship_name: (metadata as any).ship_name || (metadata as any).shipName,
        room_category: (metadata as any).room_category || (metadata as any).roomCategory,
        excursion_type: (metadata as any).excursion_type || (metadata as any).excursionType,
        price: {
          amount: metadata.total_cost,
          currency: metadata.currency
        },
        status: item.status ,
      };
    });

    this.approvalData.set({
      employee: {
        name: items[0]?.requester?.name || '',
        employee_id: items[0]?.requester_id?.toString() || '',
        companions: 0,
        department: items[0]?.metadata.cost_center || ''
      },
      trips: trips,
      policy: {
        note: 'When an employee is sending a trip request to you for booking, you are able to accept or reject the request with valid reason.'
      }
    });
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
    const queueItem = this.approvalQueueItems().find((item: ApprovalQueueItem) => item.trip_id === trip.trip_id);
    return queueItem?.metadata?.service_type || '';
  }

  getMetadata(trip: Trip): any {
    const queueItem = this.approvalQueueItems().find((item: ApprovalQueueItem) => item.trip_id === trip.trip_id);
    return queueItem?.metadata || {};
  }

  isFlight(trip: Trip): boolean {
    // return this.getServiceType(trip) === 'flight';
    return this.getServiceType(trip) === 'airline';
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
    // Find the corresponding approval queue item
    const queueItem = this.approvalQueueItems().find((item: ApprovalQueueItem) => item.trip_id === trip.trip_id);
    if (queueItem) {
      this.router.navigate(['/corporate/approval-queue/details', queueItem.id]);
    } else {
      this.router.navigate(['/corporate/approval-queue/details', trip.trip_id]);
    }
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
          // Reload to refresh the list
          this.loadApprovalQueue();
        },
        error: () => {
          this.snackbarService.error('Failed to approve trip');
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
          // Reload to refresh the list
          this.loadApprovalQueue();
        },
        error: () => {
          this.snackbarService.error('Failed to reject trip');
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

  getTripTitle(trip: Trip): string {
    switch (trip.type) {
      case 'Flight':
        return ` ${trip.provider}, ${trip.from} → ${trip.to}`;
      case 'Hotel':
        return ` ${trip.provider}`;
      case 'Car Rental':
        return ` ${trip.provider}, ${trip.pickup_location}`;
      case 'Visa':
        return ` ${trip.provider}`;
      case 'Insurance':
        return ` ${trip.provider}`;
      case 'Vacation Package':
        return `${trip.provider}, ${trip.destination}`;
      case 'Cruise':
        return `${trip.provider}`;
      case 'Mobile Plan':
        return `${trip.provider}`;
      case 'Experience':
        return `${trip.provider}`;
      default:
        return ` ${trip.provider}`;
    }
  }

  getTripName(trip: Trip): string {
    // Get trip name from location (which contains trip_name from API)
    if (trip.location) {
      return trip.location;
    }
    // Fallback to type-based naming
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

