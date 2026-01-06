import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { BookingPageHeadComponent } from '../../../shared/components/booking-page-head/booking-page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ServiceBookingCardComponent } from '../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { TravelerDetailsCardComponent } from '../../../shared/components/cards/traveler-details-card/traveler-details-card.component';
import { LineDetailsCardComponent } from '../../../shared/components/cards/line-details-card/line-details-card.component';
import { CommonModule } from '@angular/common';
import { CompanyDetailsCardComponent } from '../../../shared/components/cards/company-details-card/company-details-card.component';
import { BookingDetailsCardComponent } from '../../../shared/components/cards/booking-details-card/booking-details-card.component';
import { AdditionalInfoDetailsCardComponent } from '../../../shared/components/cards/additional-info-details-card/additional-info-details-card.component';
import { FarsCardDetailsComponent } from '../../../shared/components/cards/fars-card-details/fars-card-details.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { RequestViewComponent } from './request-view/request-view.component';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';

@Component({
  selector: 'app-allbooking-details',
  imports: [
    BookingPageHeadComponent,
    TranslateModule,
    ServiceBookingCardComponent,
    LineDetailsCardComponent,
    CommonModule,
    TravelerDetailsCardComponent,
    CompanyDetailsCardComponent,
    BookingDetailsCardComponent,
    AdditionalInfoDetailsCardComponent,
    FarsCardDetailsComponent,
    RequestViewComponent
  ],
  templateUrl: './allbooking-details.component.html',
  styleUrl: './allbooking-details.component.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllbookingDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  bookingData = signal<any>({});
  bookingDetails = signal<any[]>([]);
  router: Router = inject(Router);
  route: ActivatedRoute = inject(ActivatedRoute);
  isAdmin = signal<boolean>(false);
  isCorporate = signal<boolean>(false);
  showViewRequest = signal<boolean>(false);
  tripName = signal<any>(null);
  status = signal<any>(null);
  action = signal<any>(null);

  // Computed signals
  isDraft = computed(() => this.status() === 'Draft');
  isInProgress = computed(() => this.status() === 'In Progress');
  isBooked = computed(() => this.status() === 'Booked');
  isCancelled = computed(() => this.status() === 'Cancelled');
  hasReturnDate = computed(() => this.bookingData()?.details?.return_date);
  isFlightService = computed(() => this.bookingData()?.service === 'flight');

  // Reference to avoid unused import lint when only used in template
  private readonly requestViewRef = RequestViewComponent;

  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }


  onActionClick(): void {
    // Handle action click
  }

  private updateUserRole(user: any): void {
    const role = user?.role;
    if (role === 'super_admin') {
      this.isAdmin.set(true);
      this.isCorporate.set(false);
    } else if (role === 'corporate_admin') {
      this.isCorporate.set(true);
      this.isAdmin.set(false);
    } else {
      this.isAdmin.set(false);
      this.isCorporate.set(false);
    }
  }

  onBook(): void {
    const booking = this.bookingData();
    const currentStatus = this.status();

    if (currentStatus === 'Draft') {
      if (this.isAdmin()) {
        this.router.navigate([
          'alma/allbooking/review-booking',
          booking.trip_id,
        ]);
      } else if (this.isCorporate()) {
        this.router.navigate([
          'corporate/allbooking/review-booking',
          booking.trip_id,
        ]);
      }
    } else if (currentStatus === 'In Progress') {
      if (this.isAdmin()) {
        this.router.navigate([
          'alma/allbooking/modify-booking-details',
          booking.trip_id,
        ]);
      } else if (this.isCorporate()) {
        this.router.navigate([
          'corporate/allbooking/modify-booking-details',
          booking.trip_id,
        ]);
      }
    } else if (currentStatus === 'Cancelled' || currentStatus === 'Booked') {
      // Open invoice in new tab
      const invoiceUrl = this.router.createUrlTree(['/invoice', booking.trip_id]).toString();
      window.open(invoiceUrl, '_blank');
    }
  }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.updateUserRole(user);

    if (!user) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.updateUserRole(res.user || res);
        }
      });
    }

    const id = this.route.snapshot.params['id'];
    this.http.get<any>('/assets/data/allbooking.json')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          // Handle Amadeus API response format
          const bookings = response.data || response; // Support both formats
          const booking = Array.isArray(bookings)
            ? bookings.find((item: any) => {
              const attrs = item.attributes || item;
              return attrs.trip_id === id || item.id === id;
            })
            : null;

          // Extract attributes if in Amadeus format
          const bookingData = booking?.attributes || booking || {};
          this.bookingData.set(bookingData);

          this.bookingDetails.set([
            {
              key: 'BOOKING_ON_BEHALF',
              value: bookingData.requestedBy,
            },
            {
              key: 'TRIP_DATE',
              value: bookingData.trip_date,
            },
            {
              key: 'TRIP_ID',
              value: bookingData.trip_id,
            },
            {
              key: 'TRIP_TYPE',
              value: bookingData.trip_type,
            },
          ]);

          this.tripName.set(bookingData.trip_name);
          this.status.set(bookingData.status);
          this.action.set(
            bookingData.status === 'Draft'
              ? this.translate.instant('DELETE_TRIP')
              : null
          );
        },
        error: () => {
          this.bookingData.set({});
          this.bookingDetails.set([]);
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onViewRequest(): void {
    this.showViewRequest.set(true);
  }

  hideViewRequest(): void {
    this.showViewRequest.set(false);
  }
}
