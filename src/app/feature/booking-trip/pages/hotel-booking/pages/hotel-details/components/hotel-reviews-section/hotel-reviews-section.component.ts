import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { ReviewItemComponent } from './review-item/review-item.component';
import { HotelReviews, EMPTY_HOTEL_REVIEWS } from '../../models/hotel-details-view.models';
import { HOTEL_DETAILS_TRANSLATION_KEYS, ARIA_LABELS } from '../../constants/hotel-details.constants';

@Component({
  selector: 'app-hotel-reviews-section',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-reviews-section.component.html',
  styleUrl: './hotel-reviews-section.component.css'
})
export class HotelReviewsSectionComponent {
  reviewsData = input.required<HotelReviews>();

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;
  readonly starArray: ReadonlyArray<number> = [1, 2, 3, 4, 5];

  readonly reviews = computed<HotelReviews>(() => {
    const data = this.reviewsData();
    return data || EMPTY_HOTEL_REVIEWS;
  });

  readonly formattedRating = computed<string>(() => {
    const rating = this.reviews().rating;
    return rating > 0 ? rating.toFixed(1) : '0.0';
  });

  readonly reviewCountText = computed<string>(() => {
    const count = this.reviews().count;
    return `${count}`;
  });

  isStarActive(star: number): boolean {
    return star <= this.reviews().starRating;
  }

  readonly showReviewsList = computed<boolean>(() => {
    return this.reviews().items.length > 0;
  });

  readonly reviewItems = computed(() => {
    return this.reviews().items;
  });

  trackByStar(index: number, star: number): number {
    return star;
  }

  trackByReview(index: number): number {
    return index;
  }
}
