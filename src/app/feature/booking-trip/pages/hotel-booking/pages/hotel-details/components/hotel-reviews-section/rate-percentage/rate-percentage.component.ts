import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { RatingPercentage } from '../../../models/hotel-details-view.models';

const DEFAULT_RATINGS: ReadonlyArray<RatingPercentage> = [
  { label: 'Excellent', percentage: 44 },
  { label: 'Very Good', percentage: 29 },
  { label: 'Average', percentage: 11 },
  { label: 'Poor', percentage: 7 },
  { label: 'Bad', percentage: 8 },
] as const;

@Component({
  selector: 'app-rate-percentage',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './rate-percentage.component.html',
  styleUrl: './rate-percentage.component.css'
})
export class RatePercentageComponent {
  ratings = input<ReadonlyArray<RatingPercentage>>(DEFAULT_RATINGS);

  readonly validatedRatings = computed<ReadonlyArray<RatingPercentage>>(() => {
    const data = this.ratings();
    return data.length > 0 ? data : DEFAULT_RATINGS;
  });

  trackByRating(index: number, rating: RatingPercentage): string {
    return `${rating.label}-${index}`;
  }

  getColorClass(label: string): string {
    const colorMap: Record<string, string> = {
      'Excellent': 'bg-success',
      'Very Good': 'bg-info',
      'Average': 'bg-warning',
      'Poor': 'bg-orange',
      'Bad': 'bg-danger',
    };
    return colorMap[label] || 'bg-secondary';
  }
}
