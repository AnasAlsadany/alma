import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { ServiceBookingCardComponent } from '../../../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { FarsCardDetailsComponent } from '../../../../../shared/components/cards/fars-card-details/fars-card-details.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-review-booking-details',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    PageHeadComponent,
    ServiceBookingCardComponent,
    FarsCardDetailsComponent,
    CustomBtnComponent,
    InputTextComponent
  ],
  templateUrl: './review-booking-details.component.html',
  styleUrl: './review-booking-details.component.css'
})
export class ReviewBookingDetailsComponent implements OnInit {
  bookingDetails: any | null = null;
  loading: boolean = true;
  giftCardCode: string = '30AOFFKL12650ACF';
  giftCardVerified: boolean = true;

  constructor(private translate: TranslateService, private router: Router) {}

  ngOnInit(): void {
    this.loading = false;
    this.bookingDetails = {
      trip_id: '#1120',
      trip_name: 'Dubai Trip',
      trip_type: 'Business',
      trip_dates: {
        departure_date: '22 Jun 2025',
      },
      traveler: {
        name: 'Ahmed Raisi',
        profileIcon: 'assets/FakeImage/images.png',
      },
      fareSummary: {
        baseFare: {
          flight: 949,
          room: 704,
        },
        otherServices: [],
        taxesAndFees: 140,
        platformFees: 5,
        discounts: {
          percentage: 4.11,
          amount: 30,
        },
        total: 1601,
        currency: 'SAR',
      },
      bookings: [
        {
          booking_id: 'B-FLT-001',
          type: 'flight',
          service_type: 'airline',
          status: 'pending',
          price: 949,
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

  formatCurrency(amount: number, currency: string): string {
    return `${currency} ${amount.toLocaleString()}`;
  }

  getTotalTaxes(): number {
    if (!this.bookingDetails?.bookings) {
      return this.bookingDetails?.fareSummary?.taxesAndFees || 0;
    }
    return this.bookingDetails.bookings.reduce(
      (sum: number, booking: any) => sum + (booking.taxes || 0),
      0
    );
  }

  onBookNow(): void {
    this.router.navigate(['/corporate/approval-queue/complete-booking-details', this.bookingDetails.trip_id]);
  }

  onSubmitForApproval(): void {
    // Submit for approval implementation
  }

  onVerifyGiftCard(): void {
    if (this.giftCardCode && this.giftCardCode.trim()) {
      this.giftCardVerified = true;
    }
  }
}
