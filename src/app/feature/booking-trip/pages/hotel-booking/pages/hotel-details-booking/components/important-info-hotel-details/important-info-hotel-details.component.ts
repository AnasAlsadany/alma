import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ARIA_LABELS, HOTEL_BOOKING_TRANSLATION_KEYS, IMPORTANT_INFO_ITEMS } from '../../constants/hotel-details-booking.constants';
import { ImportantInfoItem } from '../../models/hotel-details-booking.models';



interface ImportantInfo {
  readonly checkInTime: string;
  readonly checkOutTime: string;
  readonly items: ReadonlyArray<ImportantInfoItem>;
}

const DEFAULT_INFO: ImportantInfo = {
  checkInTime: '1:30 PM',
  checkOutTime: '11 AM',
  items: IMPORTANT_INFO_ITEMS,
} as const;

@Component({
  selector: 'app-important-info-hotel-details',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './important-info-hotel-details.component.html',
  styleUrl: './important-info-hotel-details.component.css'
})
export class ImportantInfoHotelDetailsComponent {
  hotelInfo = input<ImportantInfo | null>(null);

  readonly translationKeys = HOTEL_BOOKING_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly info = computed<ImportantInfo>(() => {
    return this.hotelInfo() ?? DEFAULT_INFO;
  });

  readonly infoItems = computed<ReadonlyArray<string>>(() => {
    const checkIn = this.info().checkInTime;
    const checkOut = this.info().checkOutTime;

    return [
      `Hotel Check-in Time is ${checkIn}, Check-out Time is ${checkOut}.`,
      'Passport, Aadhar, Driving License and Govt. ID are accepted as ID proof(s)',
      'Pets are not allowed',
      'Outside food is not allowed',
    ];
  });

  trackByItem(index: number, item: string): string {
    return `${item}-${index}`;
  }
}
