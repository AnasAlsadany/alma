import { Component, ViewChild, inject, OnInit, OnDestroy, ChangeDetectionStrategy, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BookingPageHeadComponent } from '../../../../shared/components/booking-page-head/booking-page-head.component';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LineDetailsCardComponent } from '../../../../shared/components/cards/line-details-card/line-details-card.component';
import { ServiceBookingCardComponent } from '../../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { CompanyBillingDetailsFormComponent } from '../../../../shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import { AdditionalBookingInformationFormComponent } from '../../../../shared/components/cards/additional-booking-information-form/additional-booking-information-form.component';
import { ApprovalRequiredFormComponent } from '../../../../shared/components/cards/approval-required-form/approval-required-form.component';
import { PaymentOptionsCardComponent } from '../../../../shared/components/cards/payment-options-card/payment-options-card.component';
import { FarsCardDetailsComponent } from '../../../../shared/components/cards/fars-card-details/fars-card-details.component';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-review-booking',
  imports: [
    BookingPageHeadComponent,
    CommonModule,
    TranslateModule,
    LineDetailsCardComponent,
    ServiceBookingCardComponent,
    CompanyBillingDetailsFormComponent,
    AdditionalBookingInformationFormComponent,
    ApprovalRequiredFormComponent,
    PaymentOptionsCardComponent,
    FarsCardDetailsComponent,
  ],
  templateUrl: './review-booking.component.html',
  styleUrl: './review-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ReviewBookingComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  route: ActivatedRoute = inject(ActivatedRoute);
  router: Router = inject(Router);

  bookingData = signal<any>({});
  bookingDetails = signal<any[]>([]);
  tripName = signal<any>(null);
  status = signal<any>(null);
  action = signal<any>(null);
  billingDetailsForm?: FormGroup;
  additionalTrNumberForm?: FormGroup;
  approvalRequiredForm?: FormGroup;
  aggregatedFareSummary = signal<{
    baseFare: { [key: string]: number };
    otherServices: Array<{ name: string; amount: number }>;
    taxesAndFees: number;
    platformFees: number;
    currency?: string;
  }>({
    baseFare: {},
    otherServices: [],
    taxesAndFees: 0,
    platformFees: 0,
    currency: 'SAR',
  });

  @ViewChild(CompanyBillingDetailsFormComponent)
  billingFormComp?: CompanyBillingDetailsFormComponent;
  @ViewChild(AdditionalBookingInformationFormComponent)
  additionalFormComp?: AdditionalBookingInformationFormComponent;
  @ViewChild(ApprovalRequiredFormComponent)
  approvalFormComp?: ApprovalRequiredFormComponent;

  constructor(private http: HttpClient, private translate: TranslateService) {}
  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.http.get<any>('/assets/data/allbooking.json').subscribe({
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
            key: 'HOTEL_BOOKING.BOOKING_ON_BEHALF',
            value: bookingData.requestedBy,
          },
          {
            key: 'HOTEL_BOOKING.TRIP_DATE',
            value: bookingData.trip_date,
          },
          {
            key: 'HOTEL_BOOKING.TRIP_ID',
            value: bookingData.trip_id,
          },
          {
            key: 'HOTEL_BOOKING.TRIP_TYPE',
            value: bookingData.trip_type,
          },
        ]);

        this.tripName.set(bookingData.trip_name);
        this.status.set(bookingData.status);
        this.buildAggregatedFareSummary();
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

  private buildAggregatedFareSummary(): void {
    const booking = this.bookingData();
    const baseSummary = booking?.fareSummary || {};
    const aggregated = {
      baseFare: { ...(baseSummary.baseFare || {}) },
      otherServices: Array.isArray(baseSummary.otherServices)
        ? [...baseSummary.otherServices]
        : [],
      taxesAndFees: baseSummary.taxesAndFees || 0,
      platformFees: baseSummary.platformFees || 0,
      currency: baseSummary.currency || 'SAR',
    };

    const services = booking?.otherServices || [];

    services.forEach((service: any) => {
      const fare = service?.attributes?.fareSummary || service?.fareSummary;
      if (!fare) return;

      const fareBase = fare.baseFare || {};
      Object.keys(fareBase).forEach((key) => {
        const value = fareBase[key];
        if (typeof value === 'number') {
          aggregated.baseFare[key] = (aggregated.baseFare[key] || 0) + value;
        }
      });

      if (Array.isArray(fare.otherServices)) {
        aggregated.otherServices.push(...fare.otherServices);
      }

      if (typeof fare.taxesAndFees === 'number') {
        aggregated.taxesAndFees += fare.taxesAndFees;
      }

      if (typeof fare.platformFees === 'number') {
        aggregated.platformFees += fare.platformFees;
      }

      if (fare.currency && !aggregated.currency) {
        aggregated.currency = fare.currency;
      }
    });

    this.aggregatedFareSummary.set(aggregated);
  }

  getReturnTripBooking(): any {
    const booking = this.bookingData();
    // If return_trip exists, use it directly
    if (booking.return_trip) {
      const returnTrip = booking.return_trip;
      return {
        ...booking,
        details: {
          ...returnTrip,
          // Ensure all required fields are present
          airline: returnTrip.airline || booking.details?.airline,
          flight_number: returnTrip.flight_number,
          service_reference:
            returnTrip.service_reference ||
            booking.details?.service_reference,
          departure_date: returnTrip.departure_date,
          return_date: returnTrip.return_date || returnTrip.departure_date, // For return, arrival is the return
          from: returnTrip.from,
          to: returnTrip.to,
          stops: returnTrip.stops || 'Non Stop',
          duration: returnTrip.duration,
          aircraft_type: returnTrip.aircraft_type,
          cabin_class: returnTrip.cabin_class,
          fare_class: returnTrip.fare_class,
          direction: 'return',
          baggage: returnTrip.baggage || booking.details?.baggage,
          seats: returnTrip.seats,
          meal: returnTrip.meal,
          policy_status:
            returnTrip.policy_status || booking.details?.policy_status,
          supplier_name:
            returnTrip.supplier_name || booking.details?.supplier_name,
          is_refundable:
            returnTrip.is_refundable !== undefined
              ? returnTrip.is_refundable
              : booking.details?.is_refundable,
        },
        service_reference:
          returnTrip.service_reference ||
          booking.details?.service_reference,
      };
    }

    // If Amadeus format with itineraries, extract return segment
    if (
      booking.itineraries &&
      booking.itineraries.length > 1
    ) {
      const returnItinerary = booking.itineraries[1];
      const returnSegment = returnItinerary.segments?.[0];

      if (returnSegment) {
        return {
          ...booking,
          details: {
            airline: booking.details?.airline || 'Emirates',
            flight_number: `${returnSegment.carrierCode} ${returnSegment.number}`,
            service_reference: booking.details?.service_reference,
            departure_date: this.formatAmadeusDateTime(
              returnSegment.departure?.at
            ),
            return_date: this.formatAmadeusDateTime(returnSegment.arrival?.at),
            from:
              returnSegment.departure?.iataCode || booking.details?.to,
            to:
              returnSegment.arrival?.iataCode || booking.details?.from,
            stops:
              returnSegment.numberOfStops === 0
                ? 'Non Stop'
                : `${returnSegment.numberOfStops} Stop(s)`,
            duration: this.formatDuration(returnSegment.duration),
            aircraft_type: this.getAircraftName(returnSegment.aircraft?.code),
            cabin_class: booking.details?.cabin_class || 'Business',
            fare_class: booking.details?.fare_class || 'Business',
            direction: 'return',
            baggage: booking.details?.baggage,
            seats: booking.return_trip?.seats,
            meal: booking.return_trip?.meal,
            policy_status: booking.details?.policy_status,
            supplier_name: booking.details?.supplier_name,
            is_refundable: booking.details?.is_refundable,
          },
        };
      }
    }

    // Fallback: use return_date from details to create return trip
    if (booking.details?.return_date) {
      return {
        ...booking,
        details: {
          ...booking.details,
          departure_date: booking.details.return_date,
          from: booking.details.to,
          to: booking.details.from,
          direction: 'return',
          flight_number: booking.details.flight_number,
          airline: booking.details.airline,
        },
      };
    }

    return booking;
  }

  private formatAmadeusDateTime(dateTime: string): string {
    if (!dateTime) return '';
    try {
      const date = new Date(dateTime);
      const days = [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ];
      const months = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ];
      const dayName = days[date.getDay()];
      const day = date.getDate();
      const month = months[date.getMonth()];
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${dayName}, ${day} ${month} ${year}, ${hours}:${minutes}`;
    } catch {
      return dateTime;
    }
  }

  private formatDuration(duration: string): string {
    if (!duration) return '';
    // Convert PT7H15M to 7h 15m
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (match) {
      const hours = match[1] || '0';
      const minutes = match[2] || '0';
      return `${hours}h ${minutes}m`;
    }
    return duration;
  }

  private getAircraftName(code: string): string {
    const aircraftMap: { [key: string]: string } = {
      '737': 'Boeing 737',
      '777': 'Boeing 777',
      '787': 'Boeing 787',
      '320': 'Airbus A320',
      '330': 'Airbus A330',
      '350': 'Airbus A350',
      '380': 'Airbus A380',
    };
    return aircraftMap[code] || `Aircraft ${code}`;
  }

  //! Actions Buttons Functions

  onApprove(): void {
    // Handle approve action
  }

  onBook(): void {
    const billingForm = this.billingFormComp?.form;
    const additionalForm = this.additionalFormComp?.form;
    const approvalForm = this.approvalFormComp?.form;

    if (!billingForm || !additionalForm || !approvalForm) {
      return;
    }

    billingForm.markAllAsTouched();
    additionalForm.markAllAsTouched();
    approvalForm.markAllAsTouched();
    if (billingForm.invalid || additionalForm.invalid) {
      return;
    }

    const booking = this.bookingData();
    const payload = {
      trip_id: booking.trip_id,
      billing_details: billingForm.value,
      additional_tr_number: additionalForm.value,
      approval_required: approvalForm.value,
    };

    // this.http.post('/api/bookings/submit-company-booking', payload)
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe({
    //     next: (res) => {
    //       alert('Booking submitted successfully!');
    //       // this.router.navigate(['/success']);
    //     },
    //     error: (err) => {
    //       alert('Submission failed. Please try again.');
    //     }
    // });
  }
}
