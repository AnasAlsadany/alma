import { Component, input, signal, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { AmenitiesHotelDrawerComponent } from '../amenities-hotel-drawer/amenities-hotel-drawer.component';
import { HotelAmenities, isHotelAmenities, EMPTY_HOTEL_AMENITIES } from '../../models/hotel-details-view.models';
import { HOTEL_DETAILS_TRANSLATION_KEYS, ARIA_LABELS } from '../../constants/hotel-details.constants';

interface AmenityCategory {
  readonly titleKey: string;
  readonly key: keyof HotelAmenities;
  readonly showAllLink?: boolean;
}

@Component({
  selector: 'app-hotel-amenities-section',
  standalone: true,
  imports: [AmenitiesHotelDrawerComponent, TranslateModule],
  templateUrl: './hotel-amenities-section.component.html',
  styleUrl: './hotel-amenities-section.component.css'
})
export class HotelAmenitiesSectionComponent {
  amenities = input.required<HotelAmenities>();

  readonly isDrawerOpen = signal<boolean>(false);

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly categories: ReadonlyArray<AmenityCategory> = [
    { 
      titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.POPULAR_AMENITIES, 
      key: 'popular',
      showAllLink: true,
    },
    { 
      titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.BASIC_FACILITIES, 
      key: 'basic',
    },
    { 
      titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.GENERAL_SERVICES, 
      key: 'general',
    },
    { 
      titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.TRANSFER, 
      key: 'transfer',
    },
    { 
      titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.FOOD_AND_DRINKS, 
      key: 'food',
    },
  ] as const;

  readonly validatedAmenities = computed<HotelAmenities>(() => {
    const data = this.amenities();
    return isHotelAmenities(data) ? data : EMPTY_HOTEL_AMENITIES;
  });

  readonly hasAmenities = computed<boolean>(() => {
    const amenities = this.validatedAmenities();
    return Object.values(amenities).some(arr => arr.length > 0);
  });

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
  }

  onDrawerVisibleChange(visible: boolean): void {
    this.isDrawerOpen.set(visible);
  }

  getAmenitiesForCategory(key: keyof HotelAmenities): ReadonlyArray<string> {
    return this.validatedAmenities()[key] || [];
  }

  categoryHasItems(key: keyof HotelAmenities): boolean {
    return this.getAmenitiesForCategory(key).length > 0;
  }

  trackByCategory(index: number, category: AmenityCategory): string {
    return category.key;
  }

  trackByAmenity(index: number, item: string): string {
    return `${item}-${index}`;
  }
}
