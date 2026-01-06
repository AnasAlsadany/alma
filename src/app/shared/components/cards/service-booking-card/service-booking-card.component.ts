import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-service-booking-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './service-booking-card.component.html',
  styleUrl: './service-booking-card.component.css',
})
export class ServiceBookingCardComponent {
  @Input() booking: any;
  @Input() serviceType: string = ''; // 'flight', 'hotel', 'car_rental', 'train', etc.
  @Input() titleKey?: string;
  @Input() showCorporateTag: boolean = true;
  @Input() tripimage: string = '';

  @Input() cardClass: string = 'section-card';
  @Input() headerClass: string = 'section-header';
  @Input() contentClass: string = '';

  getTitleKey(): string {
    if (this.titleKey) return this.titleKey;

    const titleMap: { [key: string]: string } = {
      flight: 'FLIGHTS_SUMMARY',
      hotel: 'HOTEL_SUMMARY',
      car_rental: 'RENTAL_CAR_SUMMARY',
      train: 'TRAIN_SUMMARY',
      visa: 'VISA_SUMMARY',
      insurance: 'INSURANCE_SUMMARY',
      package: 'PACKAGE_SUMMARY',
      cruise: 'CRUISE_SUMMARY',
      esim: 'ESIM_SUMMARY',
      excursion: 'EXCURSION_SUMMARY',
    };
    return titleMap[this.serviceType] || 'BOOKING_SUMMARY';
  }
}
