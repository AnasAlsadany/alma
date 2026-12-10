import { Component, input, output, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { HotelAmenities, EMPTY_HOTEL_AMENITIES, isHotelAmenities } from '../../models/hotel-details-view.models';
import { 
  HOTEL_DETAILS_TRANSLATION_KEYS, 
  ARIA_LABELS,
  UI_CONFIG,
} from '../../constants/hotel-details.constants';

interface AmenitySection {
  readonly titleKey: string;
  readonly key: keyof HotelAmenities;
}

@Component({
  selector: 'app-amenities-hotel-drawer',
  standalone: true,
  imports: [CommonModule, DrawerComponent, TranslateModule],
  templateUrl: './amenities-hotel-drawer.component.html',
  styleUrl: './amenities-hotel-drawer.component.css'
})
export class AmenitiesHotelDrawerComponent {
  visible = input.required<boolean>();
  amenities = input.required<HotelAmenities>();
  visibleChange = output<boolean>();

  readonly internalVisible = signal<boolean>(false);

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;
  readonly drawerWidth = UI_CONFIG.AMENITIES_DRAWER_WIDTH;

  readonly sections: ReadonlyArray<AmenitySection> = [
    { titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.POPULAR_AMENITIES, key: 'popular' },
    { titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.BASIC_FACILITIES, key: 'basic' },
    { titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.GENERAL_SERVICES, key: 'general' },
    { titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.TRANSFER, key: 'transfer' },
    { titleKey: HOTEL_DETAILS_TRANSLATION_KEYS.FOOD_AND_DRINKS, key: 'food' },
  ] as const;

  constructor() {
    effect(() => {
      const newValue = this.visible();
      this.internalVisible.set(newValue);
    });
  }

  readonly validatedAmenities = computed<HotelAmenities>(() => {
    const data = this.amenities();
    return isHotelAmenities(data) ? data : EMPTY_HOTEL_AMENITIES;
  });

  onDrawerVisibleChange(value: boolean): void {
    this.internalVisible.set(value);
    this.visibleChange.emit(value);
  }

  getAmenitiesForSection(key: keyof HotelAmenities): ReadonlyArray<string> {
    return this.validatedAmenities()[key] || [];
  }

  sectionHasItems(key: keyof HotelAmenities): boolean {
    return this.getAmenitiesForSection(key).length > 0;
  }

  trackBySection(index: number, section: AmenitySection): string {
    return section.key;
  }

  trackByAmenity(index: number, item: string): string {
    return `${item}-${index}`;
  }
}
