import { Component, input, inject, computed } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { HotelHeaderData } from '../../models/hotel-details-view.models';
import { 
  UI_CONFIG, 
  HOTEL_DETAILS_TRANSLATION_KEYS,
  ARIA_LABELS,
  ICONS,
} from '../../constants/hotel-details.constants';

@Component({
  selector: 'app-hotel-header',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-header.component.html',
  styleUrls: ['./hotel-header.component.css']
})
export class HotelHeaderComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);

  hotel = input.required<HotelHeaderData>();

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;
  readonly icons = ICONS;

  readonly mainImage = computed<string>(() => {
    const images = this.hotel().images;
    return images[0] || 'assets/FakeImage/hotel1.svg';
  });

  readonly subImages = computed<ReadonlyArray<{ src: string; index: number }>>(() => {
    const images = this.hotel().images;
    const fallback = images[0] || 'assets/FakeImage/hotel1.svg';
    
    return [1, 2, 3, 4].map(index => ({
      src: images[index] || fallback,
      index,
    }));
  });

  readonly remainingImagesCount = computed<number>(() => {
    const totalImages = this.hotel().images.length;
    return Math.max(0, totalImages - UI_CONFIG.HEADER_IMAGE_COUNT);
  });

  readonly hasMoreImages = computed<boolean>(() => {
    return this.remainingImagesCount() > 0;
  });

  readonly formattedRating = computed<string>(() => {
    const rating = this.hotel().rating;
    return rating.toFixed(1);
  });

  readonly formattedReviewCount = computed<string>(() => {
    const count = this.hotel().reviewCount;
    return `${count}/10`;
  });

  goBack(): void {
    this.location.back();
  }

  navigateToImages(): void {
    const hotelId = this.getHotelIdFromRoute();
    if (!hotelId) {
      return;
    }

    const currentUrl = this.router.url;
    const newUrl = currentUrl.replace(/\/details\/\d+/, `/images/${hotelId}`);
    this.router.navigateByUrl(newUrl);
  }

  shareHotel(): void {
    const hotelName = this.hotel().name;
    const url = window.location.href;
    
    if (navigator.share) {
      navigator.share({
        title: hotelName,
        url: url,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  }

  trackByIndex(index: number): number {
    return index;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'assets/FakeImage/hotel1.svg';
    }
  }

  private getHotelIdFromRoute(): string | null {
    return this.route.snapshot.params['id'] ?? null;
  }
}
