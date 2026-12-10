import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface CabDetailsCardVm {
  type: string;
  rating: number;
  model: string;
  image: string;
  pickUpLocation: string;
  pickUpDate: string;
  pickUpTime: string;
  dropOffLocation: string;
  dropOffDate: string;
  dropOffTime: string;
  refundable: boolean;
  inPolicy: boolean;
}

const DEFAULT_CAB_CARD: CabDetailsCardVm = {
  type: '',
  rating: 0,
  model: '',
  image: 'assets/FakeImage/Cab model.svg',
  pickUpLocation: '',
  pickUpDate: '',
  pickUpTime: '',
  dropOffLocation: '',
  dropOffDate: '',
  dropOffTime: '',
  refundable: false,
  inPolicy: false,
};

@Component({
  selector: 'app-cab-details-card-booking',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cab-details-card-booking.component.html',
  styleUrl: './cab-details-card-booking.component.css'
})
export class CabDetailsCardBookingComponent {
  readonly defaultCabImage = DEFAULT_CAB_CARD.image;

  cabData = input<CabDetailsCardVm>(DEFAULT_CAB_CARD);

  /** Empty or whitespace `image` from parent → placeholder asset. */
  readonly resolvedCabImage = computed(() => {
    const src = this.cabData().image?.trim();
    return src ? src : this.defaultCabImage;
  });

  onCabImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.getAttribute('data-cab-img-fallback') === '1') return;
    img.setAttribute('data-cab-img-fallback', '1');
    img.src = this.defaultCabImage;
  }
}
