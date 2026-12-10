import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { resolveCabIsInPolicy } from 'src/app/feature/booking-trip/pages/cab-booking/utils/cab-search.utils';

export interface CabCardData {
  type: string;
  model: string;
  location: string;
  dropOffLocation?: string;
  pickUpDate: string;
  pickUpTime: string;
  refundable: boolean;
  image: string;
  price?: number | string;
  /** From API `data.vehicle.policy.is_in_policy` after POST details. */
  isInPolicy?: boolean | null;
  policy?: { is_in_policy?: boolean } | null;
  /** @deprecated Prefer `isInPolicy` from POST details policy. */
  inPolicy?: boolean;
}

const DEFAULT_CAB_DATA: CabCardData = {
  type: 'Premium',
  model: 'Toyota Innova',
  location: 'King Khalid Intl Airport (RUH)',
  dropOffLocation: 'Wadi Laban, Riyadh',
  pickUpDate: 'Sun, 22 Jun 2025',
  pickUpTime: '11:40',
  refundable: false,
  image: 'assets/FakeImage/Cab model.svg',
};

@Component({
  selector: 'app-cab-compleate-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cab-compleate-card.component.html',
  styleUrl: './cab-compleate-card.component.css',
})
export class CabCompleateCardComponent {
  cabData = input<CabCardData>(DEFAULT_CAB_DATA);
  refundable = input<boolean>(true);
  cabType = input<string>('Rental');
  groundService = input<boolean>(false);

  readonly isInPolicy = computed(() => {
    const data = this.cabData();
    if (typeof data.isInPolicy === 'boolean') {
      return data.isInPolicy;
    }
    return resolveCabIsInPolicy(data);
  });

  truncateText(text: string | undefined | null, maxLength: number = 10): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }
}
