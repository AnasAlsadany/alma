import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { SimilarProperty } from '../../models/hotel-details-view.models';
import { HOTEL_DETAILS_TRANSLATION_KEYS, DEFAULTS } from '../../constants/hotel-details.constants';

@Component({
  selector: 'app-similar-hotel-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './similar-hotel-card.component.html',
  styleUrl: './similar-hotel-card.component.css'
})
export class SimilarHotelCardComponent {
  hotel = input.required<SimilarProperty>();

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;

  readonly hotelImage = computed<string>(() => {
    return this.hotel().image || DEFAULTS.IMAGES.HOTEL;
  });

  readonly formattedRating = computed<string>(() => {
    const rating = this.hotel().rating;
    return rating.toFixed(1);
  });

  readonly formattedUserRating = computed<string>(() => {
    const userRating = this.hotel().userRating;
    return `${userRating}/10`;
  });

  readonly formattedPrice = computed<string>(() => {
    const price = this.hotel().price;
    const currency = this.hotel().currency || DEFAULTS.CURRENCY;
    return `${currency} ${price.toLocaleString()}`;
  });

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = DEFAULTS.IMAGES.HOTEL;
    }
  }
}
