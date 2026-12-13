import { Component, Input, Output, EventEmitter, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomBtnComponent } from "../../button/custom-btn/custom-btn.component";
import { TranslateModule } from '@ngx-translate/core';

export interface BookingItem {
  type: string;
  supplier_name: string;
  price: number;
  currency?: string;
  taxes?: number;
}

export interface BaseFare {
  flight?: number;
  room?: number;
  rentalCar?: number;
  adult?: number;
  [key: string]: number | undefined;
}

export interface OtherService {
  name: string;
  amount: number;
}

export interface Discount {
  percentage: number;
  amount: number;
}

@Component({
  selector: 'app-fars-card-details',
  standalone: true,
  imports: [CommonModule, CustomBtnComponent, TranslateModule],
  templateUrl: './fars-card-details.component.html',
  styleUrl: './fars-card-details.component.css'
})
export class FarsCardDetailsComponent {
  @Input() bookings: BookingItem[] = [];
  @Input() baseFare?: BaseFare;
  @Input() otherServices: OtherService[] = [];
  @Input() totalTaxes: number = 0;
  @Input() platformFees: number = 0;
  @Input() discounts?: Discount;
  @Input() totalCost: number = 0;
  @Input() currency: string = 'SAR';
  @Input() status?: string;
  @Input() titleKey: string = 'FARE_SUMMARY';
  @Input() cardClass: string = 'fare-summary-card';
  @Input() showActionButtons: boolean = true;
  @Input() showSecondaryButton: boolean = true;
  @Input() primaryButtonKey?: string;
  @Input() secondaryButtonKey?: string;
  @Input() groundService?: boolean = false;
  @Input() formatCurrency?: (amount: number, currency: string) => string;
  @Input() getBookingTypeLabel?: (type: string) => string;
  @Output() acceptClick = new EventEmitter<void>();
  @Output() rejectClick = new EventEmitter<void>();
  @Input() showBookingButton: boolean = false;
  @Input() bookingButtonType: string = '';
  @Output() bookClick = new EventEmitter<void>();
  @Output() approveClick = new EventEmitter<void>();
  @Input() approvedStatus: boolean = false;
  @Output() viewRequestClick = new EventEmitter<void>();

  getTotalTaxes(): number {
    if (this.totalTaxes > 0) {
      return this.totalTaxes;
    }
    // Calculate from bookings if totalTaxes not provided
    return this.bookings.reduce((sum, booking) => {
      return sum + (booking.taxes || 0);
    }, 0);
  }

  onBook(): void {
    this.bookClick.emit();
  }

  onApprove(): void {
    this.approveClick.emit();
  }

  getFormattedCurrency(amount: number, currency: string): string {
    if (this.groundService && (amount == null || (amount as unknown) === '')) {
      return '-';
    }
    if (this.formatCurrency) {
      return this.formatCurrency(amount, currency);
    }
    return `${currency} ${amount}`;
  }

  getBookingLabel(type: string): string {
    if (this.getBookingTypeLabel) {
      return this.getBookingTypeLabel(type);
    }
    return type;
  }

  getBaseFareItems(): Array<{ name: string; amount: number }> {
    const items: Array<{ name: string; amount: number }> = [];
    if (!this.baseFare) return items;

    // Map of known service types to their translation keys
    const serviceTypeMap: { [key: string]: string } = {
      flight: 'FLIGHT',
      room: 'ROOM',
      hotel: 'HOTEL',
      rentalCar: 'RENTAL_CAR',
      car_rental: 'RENTAL_CAR',
      train: 'TRAIN',
      cruise: 'CRUISE',
      insurance: 'INSURANCE',
      visa: 'VISA',
      esim: 'ESIM',
      excursion: 'EXCURSION',
      package: 'PACKAGE',
      adult: 'ADULT',
    };

    // Iterate through all properties in baseFare
    for (const key in this.baseFare) {
      if (this.baseFare.hasOwnProperty(key)) {
        const value = this.baseFare[key];
        // Check if value is a number and greater than 0
        if (typeof value === 'number' && value > 0) {
          const serviceName = serviceTypeMap[key] || key.toUpperCase();
          items.push({ name: serviceName, amount: value });
        }
      }
    }

    return items;
  }

  isBookingInBaseFare(bookingType: string): boolean {
    if (!this.baseFare) return false;

    // Map booking types to baseFare keys
    const typeMap: { [key: string]: string[] } = {
      flight: ['flight'],
      hotel: ['room', 'hotel'],
      car_rental: ['rentalCar', 'car_rental'],
      train: ['train'],
      cruise: ['cruise'],
      insurance: ['insurance'],
      visa: ['visa'],
      esim: ['esim'],
      excursion: ['excursion'],
      package: ['package'],
    };

    const baseFareKeys = typeMap[bookingType] || [];
    return baseFareKeys.some(key => {
      const value = this.baseFare![key];
      return typeof value === 'number' && value > 0;
    });
  }

  onAccept(): void {
    this.acceptClick.emit();
  }

  onReject(): void {
    this.rejectClick.emit();
  }

  onViewRequest(): void {
    this.viewRequestClick.emit();
  }
}
