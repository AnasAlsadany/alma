/**
 * @fileoverview Review Item Component
 * Displays individual guest review with rating, date, and comment.
 * 
 * @author Alma Angular Team
 * @version 2.0.0
 */
import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { ReviewItem } from '../../../models/hotel-details-view.models';
import { DEFAULTS } from '../../../constants/hotel-details.constants';

/**
 * Review Item Component
 * 
 * Features:
 * - User info with avatar
 * - Star rating display
 * - Review date
 * - Comment text
 */
@Component({
  selector: 'app-review-item',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './review-item.component.html',
  styleUrl: './review-item.component.css'
})
export class ReviewItemComponent {
  // ==========================================================================
  // INPUTS
  // ==========================================================================
  
  /** Review data */
  review = input.required<ReviewItem>();
  
  /** Star rating for the review item display */
  starRating = input<number>(0);

  // ==========================================================================
  // CONSTANTS
  // ==========================================================================
  
  /** Star array for rendering stars */
  readonly starArray: ReadonlyArray<number> = [1, 2, 3, 4, 5];

  // ==========================================================================
  // COMPUTED PROPERTIES
  // ==========================================================================

  /**
   * User image with fallback
   */
  readonly userImage = computed<string>(() => {
    return this.review().userImg || 'assets/images/default-avatar.png';
  });

  /**
   * Check if star should be filled
   */
  isStarFilled(star: number): boolean {
    return star <= this.review().rating;
  }

  // ==========================================================================
  // PUBLIC METHODS
  // ==========================================================================

  /**
   * Track function for stars
   */
  trackByStar(index: number, star: number): number {
    return star;
  }

  /**
   * Handle image error
   */
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'assets/images/default-avatar.png';
    }
  }
}
