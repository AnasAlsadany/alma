import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ServiceBookingCardComponent } from '../../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { TravelerDetailsCardComponent } from '../../../../shared/components/cards/traveler-details-card/traveler-details-card.component';
import { FarsCardDetailsComponent } from '../../../../shared/components/cards/fars-card-details/fars-card-details.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent, SelectOption } from '../../../../shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-modify-booking-details',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    ServiceBookingCardComponent,
    TravelerDetailsCardComponent,
    FarsCardDetailsComponent,
    TextareaInputComponent,
    SelectInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './modify-booking-details.component.html',
  styleUrl: './modify-booking-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModifyBookingDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private translate = inject(TranslateService);
  private snackbarService = inject(SnackbarService);

  bookingData = signal<any>({});
  remark = signal<string>('');
  importantOption = signal<string>('');

  // Getters for two-way binding with ngModel
  get remarkValue(): string {
    return this.remark();
  }
  set remarkValue(value: string) {
    this.remark.set(value);
  }

  get importantOptionValue(): string {
    return this.importantOption();
  }
  set importantOptionValue(value: string) {
    this.importantOption.set(value);
  }

  // Sample data
  travelerData = {
    name: 'Ahmed Raisi',
    role: 'Founder',
    profileIcon: undefined,
  };

  flightData: any = {
    service: 'flight',
    airline: {
      name: 'Saudia',
      logo: 'https://logo.clearbit.com/saudia.com',
    },
    route: {
      from: { code: 'JED', city: 'Jeddah' },
      to: { code: 'DXB', city: 'Dubai' },
    },
    date: 'Sun, 22 Jun 2025',
    time: {
      departure: '11:40',
      arrival: '15:25',
    },
    policy: {
      refundable: false,
      inPolicy: true,
    },
  };

  fareSummary = {
    baseFare: {
      adult: 480,
    },
    otherServices: [
      { name: 'Seat', amount: 50 },
      { name: 'Insurance', amount: 92 },
    ],
    taxesAndFees: 140,
    platformFees: 5,
    discounts: {
      percentage: 4.11,
      amount: -30,
    },
    total: 787,
    currency: 'SAR',
  };

  importantOptions: SelectOption[] = [
    { value: 'proceed', label: 'Proceed with modification' },
    { value: 'cancel', label: 'Cancel modification' },
    { value: 'contact', label: 'Contact traveler' },
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    // Load booking data
    this.loadBookingData(id);
  }

  loadBookingData(id: string): void {
    this.http.get<any>('/assets/data/allbooking.json')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const bookings = response.data || response;
          const booking = Array.isArray(bookings)
            ? bookings.find((item: any) => {
                const attrs = item.attributes || item;
                return attrs.trip_id === id || item.id === id;
              })
            : null;

          const bookingData = booking?.attributes || booking || {};
          this.bookingData.set(bookingData);
          this.initializeData();
        },
        error: () => {
          this.bookingData.set({});
          this.initializeData(); // Use sample data on error
        },
      });
  }

  initializeData(): void {
    const booking = this.bookingData();
    // Initialize with booking data or use sample data
    if (booking.traveler_name) {
      this.travelerData.name = booking.traveler_name;
      this.travelerData.role = booking.role || 'Founder';
    }

    if (booking.service === 'flight' && booking.details) {
      this.flightData = {
        ...this.flightData,
        ...booking.details,
      };
    }

    if (booking.fareSummary) {
      this.fareSummary = { ...this.fareSummary, ...booking.fareSummary };
    }
  }

  onBack(): void {
    this.router.navigate(['../']);
  }

  onModify(): void {
    const remarkValue = this.remark();
    const importantOptionValue = this.importantOption();
    
    if (!remarkValue.trim()) {
      this.snackbarService.error(this.translate.instant('REMARK_REQUIRED') || 'Remark is required', 'error');
      return;
    }

    if (!importantOptionValue) {
      this.snackbarService.error(this.translate.instant('IMPORTANT_OPTION_REQUIRED') || 'Please select an option', 'error');
      return;
    }

    const booking = this.bookingData();
    // TODO: Implement modify booking API call
    // this.http.post('/api/bookings/modify', {
    //   bookingId: booking.trip_id,
    //   remark: remarkValue,
    //   importantOption: importantOptionValue,
    // })
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe({
    //     next: () => {
    //       this.snackbarService.success(this.translate.instant('BOOKING_MODIFIED_SUCCESSFULLY') || 'Booking modified successfully', 'success');
    //       this.onBack();
    //     },
    //     error: () => {
    //       this.snackbarService.error(this.translate.instant('BOOKING_MODIFY_FAILED') || 'Failed to modify booking', 'error');
    //     }
    //   });

    // Navigate back or show success message
    this.snackbarService.success(this.translate.instant('BOOKING_MODIFIED_SUCCESSFULLY') || 'Booking modified successfully', 'success');
    this.onBack();
  }

  formatCurrency(amount: number, currency: string = 'SAR'): string {
    return `${amount} ${currency}`;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
