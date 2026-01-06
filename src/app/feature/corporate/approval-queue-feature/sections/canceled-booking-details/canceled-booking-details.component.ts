import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ServiceBookingCardComponent } from '../../../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { TravelerDetailsCardComponent } from '../../../../../shared/components/cards/traveler-details-card/traveler-details-card.component';
import { BookingDetailsCardComponent } from '../../../../../shared/components/cards/booking-details-card/booking-details-card.component';
import { CompanyDetailsCardComponent } from '../../../../../shared/components/cards/company-details-card/company-details-card.component';
import { AdditionalInfoDetailsCardComponent } from '../../../../../shared/components/cards/additional-info-details-card/additional-info-details-card.component';
import { FarsCardDetailsComponent } from '../../../../../shared/components/cards/fars-card-details/fars-card-details.component';

@Component({
  selector: 'app-canceled-booking-details',
  standalone: true,
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    ServiceBookingCardComponent,
    TravelerDetailsCardComponent,
    BookingDetailsCardComponent,
    CompanyDetailsCardComponent,
    AdditionalInfoDetailsCardComponent,
    FarsCardDetailsComponent,
  ],
  templateUrl: './canceled-booking-details.component.html',
  styleUrl: './canceled-booking-details.component.css'
})
export class CanceledBookingDetailsComponent implements OnInit {
  bookingDetails: any | null = null;
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.loading = false;
        this.loadMockData();
      }
    });
  }

  loadMockData(): void {
    // Mock data for cancelled booking
    this.bookingDetails = {
      trip_id: '#1120',
      trip_name: 'RiyadhTrip',
      trip_type: 'Guest',
      status: 'cancelled',
      traveler: {
        name: 'Ahmed Raisi',
        employee_id: 'EMP-1001',
        cost_center: 'CC100',
        profileIcon: 'assets/FakeImage/images.png',
        role: 'Founder',
      },
      billingEntity: 'Badel',
      costCenter: 'Facility',
      billToClient: false,
      travelRemark: 'Import booking',
      reasonForTravel: 'Business trip',
      additionalTRNumber: 'TR-2025-001487',
      requestedBy: 'Ahmed Raisi',
      requestedOn: '12 June 2025',
      cancelledOn: '14 June 2025',
      cancellationReason: 'Schedule conflict',
      refundAmount: 700,
      paymentMethod: 'CTA Card',
      fareSummary: {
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
          amount: 30,
        },
        total: 787,
        currency: 'SAR',
      },
      travelers: [
        {
          name: 'Faizal Khan',
          employee_id: 'EMP-1002',
          cost_center: 'CC100',
        },
        {
          name: 'Heena Khan',
          employee_id: 'EMP-1003',
          cost_center: 'CC100',
        },
        {
          name: 'Rahim Raisi',
          employee_id: 'EMP-1004',
          cost_center: 'CC100',
        },
      ],
      trip_dates: {
        departure_date: '22 Jun 2025',
      },
      currency: 'SAR',
      total_cost: 787,
      bookings: [
        {
          booking_id: 'B-FLT-001',
          type: 'flight',
          service_type: 'airline',
          status: 'cancelled',
          price: 480,
          taxes: 140,
          currency: 'SAR',
          supplier_name: 'Saudia',
          service_reference: 'PNR-XY21D',
          is_refundable: false,
          created_at: '2025-01-20T10:22:35Z',
          details: {
            from: 'JED',
            to: 'DXB',
            departure_date: 'Sun, 22 Jun 2025',
            departure_time: '11:40',
            arrival_time: '15:25',
            airline: 'Saudia',
            
            flight_number: 'SA-1234',
            fare_class: 'Economy',
            passengers: 1,
            policy_status: {
              refundable: false,
              in_policy: true,
            },
          },
        },
      ],
    };
  }

  getBookingsByType(type: string): any[] {
    if (!this.bookingDetails?.bookings) return [];
    return this.bookingDetails.bookings.filter(
      (booking: any) => booking.type === type
    );
  }

  getBookingTypeLabel(type: string): string {
    const labelMap: { [key: string]: string } = {
      flight: 'FLIGHT',
      hotel: 'HOTEL',
      car_rental: 'RENTAL_CAR',
      train: 'TRAIN',
      cruise: 'CRUISE',
      insurance: 'INSURANCE',
      visa: 'VISA',
      esim: 'ESIM',
      excursion: 'EXCURSION',
      package: 'PACKAGE',
    };
    return labelMap[type] || type.toUpperCase();
  }

  getTotalTaxes(): number {
    if (!this.bookingDetails?.bookings) return 0;
    return this.bookingDetails.bookings.reduce(
      (sum: number, booking: any) => sum + (booking.taxes || 0),
      0
    );
  }

  formatCurrency(amount: number, currency: string): string {
    return `${currency} ${amount.toLocaleString()}`;
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      pending: 'status-pending',
      approved: 'status-approved',
      rejected: 'status-rejected',
      cancelled: 'status-cancelled',
    };
    return statusMap[status] || 'status-default';
  }
}
