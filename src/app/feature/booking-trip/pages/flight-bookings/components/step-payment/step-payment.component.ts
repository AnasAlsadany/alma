import { BookingService } from 'flight-booking/booking.service';
import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingPageHeadComponent } from "shared/components/booking-page-head/booking-page-head.component";
import { ServiceBookingCardComponent } from "shared/components/cards/service-booking-card/service-booking-card.component";
import { CompanyBillingDetailsFormComponent } from "shared/components/cards/company-billing-details-form/company-billing-details-form.component";
import { AdditionalBookingInformationFormComponent } from "shared/components/cards/additional-booking-information-form/additional-booking-information-form.component";
import { ApprovalRequiredFormComponent } from "shared/components/cards/approval-required-form/approval-required-form.component";
import { PaymentOptionsCardComponent } from "shared/components/cards/payment-options-card/payment-options-card.component";
import { HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TripDetailsCardComponent } from "../../../../shared/business/trip-details-card/trip-details-card.component";
import { LineDetailsCardComponent } from "shared/components/cards/line-details-card/line-details-card.component";
import { BookingSuccessModalComponent } from "src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component";


@Component({
  selector: 'app-step-payment',
  standalone: true,
  imports: [ReactiveFormsModule, BookingPageHeadComponent, ServiceBookingCardComponent, CompanyBillingDetailsFormComponent, AdditionalBookingInformationFormComponent, ApprovalRequiredFormComponent, PaymentOptionsCardComponent, TranslateModule, TripDetailsCardComponent, LineDetailsCardComponent, BookingSuccessModalComponent],
  templateUrl: './step-payment.component.html',
  styleUrl: './step-payment.component.css'
})
export class StepPaymentComponent implements OnInit {
 route: ActivatedRoute = inject(ActivatedRoute);
  bookingData: any = {};
  bookingDetails: any[] = [];
  router: Router = inject(Router);
  tripName: any = null;
  status: any = null;
  action: any = null;
  billingDetailsForm?: FormGroup;
  additionalTrNumberForm?: FormGroup;
  approvalRequiredForm?: FormGroup;
  aggregatedFareSummary: {
    baseFare: { [key: string]: number };
    otherServices: Array<{ name: string; amount: number }>;
    taxesAndFees: number;
    platformFees: number;
    currency?: string;
  } = {
    baseFare: {},
    otherServices: [],
    taxesAndFees: 0,
    platformFees: 0,
    currency: 'SAR',
  };

  @ViewChild(CompanyBillingDetailsFormComponent)
  billingFormComp?: CompanyBillingDetailsFormComponent;
  @ViewChild(AdditionalBookingInformationFormComponent)
  additionalFormComp?: AdditionalBookingInformationFormComponent;
  @ViewChild(ApprovalRequiredFormComponent)
  approvalFormComp?: ApprovalRequiredFormComponent;

  constructor(private http: HttpClient, private translat: TranslateService) {}
  BookingService = inject(BookingService);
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
        this.bookingData = booking?.attributes || booking || {};
        this.bookingDetails = [
          {
            key: 'BOOKING_ON_BEHALF',
            value: this.bookingData.requestedBy,
          },
          {
            key: 'TRIP_DATE',
            value: this.bookingData.trip_date,
          },
          {
            key: 'TRIP_ID',
            value: this.bookingData.trip_id,
          },
          {
            key: 'TRIP_TYPE',
            value: this.bookingData.trip_type,
          },
        ];
        this.tripName = this.bookingData.trip_name;
        this.status = this.bookingData.status;
        this.buildAggregatedFareSummary();
      },
    });


    this.BookingService.currentStep.set(4);
    this.BookingService.isApprovalRequired.set(true);

  }




  private buildAggregatedFareSummary(): void {
    const baseSummary = this.bookingData?.fareSummary || {};
    const aggregated = {
      baseFare: { ...(baseSummary.baseFare || {}) },
      otherServices: Array.isArray(baseSummary.otherServices)
        ? [...baseSummary.otherServices]
        : [],
      taxesAndFees: baseSummary.taxesAndFees || 0,
      platformFees: baseSummary.platformFees || 0,
      currency: baseSummary.currency || 'SAR',
    };

    const services = this.bookingData?.otherServices || [];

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

    this.aggregatedFareSummary = aggregated;
  }

  getReturnTripBooking(): any {
    // If return_trip exists, use it directly
    if (this.bookingData.return_trip) {
      const returnTrip = this.bookingData.return_trip;
      return {
        ...this.bookingData,
        details: {
          ...returnTrip,
          // Ensure all required fields are present
          airline: returnTrip.airline || this.bookingData.details?.airline,
          flight_number: returnTrip.flight_number,
          service_reference:
            returnTrip.service_reference ||
            this.bookingData.details?.service_reference,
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
          baggage: returnTrip.baggage || this.bookingData.details?.baggage,
          seats: returnTrip.seats,
          meal: returnTrip.meal,
          policy_status:
            returnTrip.policy_status || this.bookingData.details?.policy_status,
          supplier_name:
            returnTrip.supplier_name || this.bookingData.details?.supplier_name,
          is_refundable:
            returnTrip.is_refundable !== undefined
              ? returnTrip.is_refundable
              : this.bookingData.details?.is_refundable,
        },
        service_reference:
          returnTrip.service_reference ||
          this.bookingData.details?.service_reference,
      };
    }

    // If Amadeus format with itineraries, extract return segment
    if (
      this.bookingData.itineraries &&
      this.bookingData.itineraries.length > 1
    ) {
      const returnItinerary = this.bookingData.itineraries[1];
      const returnSegment = returnItinerary.segments?.[0];

      if (returnSegment) {
        return {
          ...this.bookingData,
          details: {
            airline: this.bookingData.details?.airline || 'Emirates',
            flight_number: `${returnSegment.carrierCode} ${returnSegment.number}`,
            service_reference: this.bookingData.details?.service_reference,
            departure_date: this.formatAmadeusDateTime(
              returnSegment.departure?.at
            ),
            return_date: this.formatAmadeusDateTime(returnSegment.arrival?.at),
            from:
              returnSegment.departure?.iataCode || this.bookingData.details?.to,
            to:
              returnSegment.arrival?.iataCode || this.bookingData.details?.from,
            stops:
              returnSegment.numberOfStops === 0
                ? 'Non Stop'
                : `${returnSegment.numberOfStops} Stop(s)`,
            duration: this.formatDuration(returnSegment.duration),
            aircraft_type: this.getAircraftName(returnSegment.aircraft?.code),
            cabin_class: this.bookingData.details?.cabin_class || 'Business',
            fare_class: this.bookingData.details?.fare_class || 'Business',
            direction: 'return',
            baggage: this.bookingData.details?.baggage,
            seats: this.bookingData.return_trip?.seats,
            meal: this.bookingData.return_trip?.meal,
            policy_status: this.bookingData.details?.policy_status,
            supplier_name: this.bookingData.details?.supplier_name,
            is_refundable: this.bookingData.details?.is_refundable,
          },
        };
      }
    }

    // Fallback: use return_date from details to create return trip
    if (this.bookingData.details?.return_date) {
      return {
        ...this.bookingData,
        details: {
          ...this.bookingData.details,
          departure_date: this.bookingData.details.return_date,
          from: this.bookingData.details.to,
          to: this.bookingData.details.from,
          direction: 'return',
          flight_number: this.bookingData.details.flight_number,
          airline: this.bookingData.details.airline,
        },
      };
    }

    return this.bookingData;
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
    console.log('Approve clicked');
  }
  onBook(): void {
    const billingForm = this.billingFormComp?.form;
    const additionalForm = this.additionalFormComp?.form;
    const approvalForm = this.approvalFormComp?.form;

    if (!billingForm || !additionalForm || !approvalForm) {
      console.warn('Forms not initialized yet');
      return;
    }

    billingForm.markAllAsTouched();
    additionalForm.markAllAsTouched();
    approvalForm.markAllAsTouched();
    if (billingForm.invalid || additionalForm.invalid) {
      return;
    }

    const payload = {
      trip_id: this.bookingData.trip_id,
      billing_details: billingForm.value,
      additional_tr_number: additionalForm.value,
      approval_required: approvalForm.value,
    };

    console.log('FINAL SUBMIT →', payload);

    // Show different modal depending on whether approval is required
    if (this.BookingService.isApprovalRequired()) {
      // Open approval-submitted modal (separate dialog)
      this.BookingService.openApprovalModal({
        title: 'Trip Request ',
        icon: '/assets/icons/rihgt.svg',
        subtitle: 'Trip Request Successfully Sent!',
        description: 'We’ve received your flight booking request and are currently reviewing it. Once your request is approved, you’ll be able to proceed with booking your flight seamlessly.',
      });
    } else {
      // Default booking success modal (separate dialog)
      this.BookingService.openBookingModal({
        title: 'FLIGHT_BOOKING.BOOKING_COMPLETED',
        subtitle: 'FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
        description: 'FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC',
      });
    }
  }


  openDialog() {
    this.BookingService.isOpen.set(true);
  }
  closeDialog() {
    this.BookingService.isOpen.set(false);
  }




  // mockdata
    flight = signal({
    id: 1,
    airline: {
      name: 'Saudia',
      logo: '/assets/FakeImage/Logo_of_Saudia 1.png'
    },
    date: 'Sun, 22 Jun 2025',
    departure: {
      time: '11:40',
      location: {
        code: 'JED',
        city: 'Jeddah',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1'
      }
    },
    arrival: {
      time: '15:25',
      location: {
        code: 'DXB',
        city: 'Dubai',
        airportName: "King Khaled Int'l",
        terminal: 'Terminal 5'
      }
    },
    duration: '2 h 45 m',
    type: 'Non Stop',
    status: {
      isRefundable: false, // Non-Refundable (Red)
      inPolicy: true       // In Policy (Green)
    },
    baggage: {
      cabin: true,
      checked: false
    }

  });

}
