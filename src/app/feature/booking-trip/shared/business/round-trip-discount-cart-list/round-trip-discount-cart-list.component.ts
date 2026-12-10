import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

export interface TripSegment {
  title: string;
  startTime: string;
  endTime: string;
  fare: string;
}

export interface PricingInfo {
  originalPrice: string;
  currentPrice: string;
  discountText: string;
}

export interface RoundTripDiscountCartData {
  departure: TripSegment;
  return: TripSegment;
  pricing: PricingInfo;
}

@Component({
  selector: 'app-round-trip-discount-cart-list',
  standalone: true,
  imports: [CustomBtnComponent, TranslateModule, CommonModule],
  templateUrl: './round-trip-discount-cart-list.component.html',
  styleUrl: './round-trip-discount-cart-list.component.css'
})
export class RoundTripDiscountCartListComponent {
  @Input() data: RoundTripDiscountCartData = {
    departure: {
      title: 'Departure - Saudia',
      startTime: '11:40',
      endTime: '15:25',
      fare: 'SAR 602'
    },
    return: {
      title: 'Return - Saudia',
      startTime: '17:30',
      endTime: '19:30',
      fare: 'SAR 604'
    },
    pricing: {
      originalPrice: 'SAR 1,206',
      currentPrice: 'SAR 1,106',
      discountText: 'SAR 100 Discount'
    }
  };

  @Output() continueClick = new EventEmitter<void>();

  onContinue(): void {
    console.log('Continue button clicked');
    this.continueClick.emit();
  }
}
