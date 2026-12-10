import { Component, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';


export interface BookingCardData {
  name: string;
  location: string;
  checkIn: string;
  checkOut?: string;
  policy: string;
  price?: number | string;
  isRefundable?: boolean;
  isInPolicy?: boolean;
  policyStatus?: string;
  image: string;
  duration?: string;
  excursionType?: string;
}

export type BookingCardType = 'hotel' | 'cruise' | 'visa' | 'excursion' | 'insurance';

@Component({
  selector: 'app-booking-summary-card',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './booking-summary-card.component.html',
  styleUrls: ['./booking-summary-card.component.css'],
})
export class BookingSummaryCardComponent {
  /** Title key for translation */
  readonly title = input<string>('HOTEL_BOOKING.HOTEL_SUMMARY');

  /** Card type - determines icon display */
  readonly type = input<BookingCardType>('hotel');

  /** Booking summary data to display */
  readonly hotelData = input.required<BookingCardData>();

  /** Whether this is a holiday package (affects image sizing) */
  readonly holiday = input<boolean>(false);

  /** Emitted when edit icon is clicked — parent handles navigation */
  readonly editClick = output<void>();

  /**
   * Edit icon click: always emit; parent owns navigation.
   */
  onEditClick(): void {
    this.editClick.emit();
  }

  groundService = input<boolean>(false);
  editIcon = input<boolean>(true);
  viewDetails = input<boolean>(false);

  showViewDetails(): boolean {
    return this.viewDetails() || this.type() === 'insurance';
  }
}
