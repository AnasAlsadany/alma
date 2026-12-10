import { Component, OnInit, signal, inject, computed, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';

import { HotelsSliderImagesComponent } from './hotels-slider-images/hotels-slider-images.component';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { HotelDetailsFacade } from '../../../../services/state/hotel-details.facade';

interface ImageCategory {
  readonly name: string;
  readonly translationKey: string;
  readonly images: ReadonlyArray<string>;
}

interface HotelInfo {
  readonly name: string;
  readonly id: number;
}

const TRANSLATION_KEYS = {
  BACK_TO: 'HOTEL_LIST.BACK_TO',
  SELECT_ROOM: 'HOTEL_LIST.SELECT_ROOM',
  PHOTOS_VIDEOS: 'HOTEL_LIST.PHOTOS_VIDEOS',
  ROOM: 'HOTEL_LIST.ROOM',
  WASHROOM: 'HOTEL_LIST.WASHROOM',
  OUTDOOR: 'HOTEL_LIST.OUTDOOR',
  SWIMMING_POOL: 'HOTEL_LIST.SWIMMING_POOL',
  RESTAURANT: 'HOTEL_LIST.RESTAURANT',
  MORE_IMAGES: 'HOTEL_LIST.MORE_IMAGES',
} as const;

const ARIA_LABELS = {
  BACK_BUTTON: 'Go back to hotel details',
  SELECT_ROOM: 'Select room for booking',
  IMAGE_GALLERY: 'Hotel image gallery',
  TAB_BUTTON: 'View images',
  IMAGE_ITEM: 'Click to view full image',
} as const;

const UI_CONFIG = {
  MAX_VISIBLE_IMAGES: 6,
  DEFAULT_HOTEL_ID: 1,
} as const;

const DEFAULT_IMAGES: ReadonlyArray<string> = [
  'assets/FakeImage/hotel1.svg',
  'assets/FakeImage/hotel2.svg',
  'assets/FakeImage/hotel5.svg',
];

@Component({
  selector: 'app-hottels-rooms-images',
  standalone: true,
  imports: [CommonModule, HotelsSliderImagesComponent, TranslateModule],
  templateUrl: './hottels-rooms-images.component.html',
  styleUrl: './hottels-rooms-images.component.css'
})
export class HottelsRoomsImagesComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hotelDetailsFacade = inject(HotelDetailsFacade);

  readonly translationKeys = TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly hotelId = signal<string | null>(null);
  readonly activeTab = signal<string>('Room');
  readonly isSliderOpen = signal<boolean>(false);
  readonly selectedImageIndex = signal<number>(0);
  readonly loading = signal<boolean>(true);

  readonly hotel = signal<HotelInfo>({
    name: 'Hotel',
    id: UI_CONFIG.DEFAULT_HOTEL_ID,
  });

  readonly imageCategories = signal<Record<string, ImageCategory>>({
    Room: {
      name: 'Room',
      translationKey: TRANSLATION_KEYS.ROOM,
      images: [...DEFAULT_IMAGES, ...DEFAULT_IMAGES],
    },
    Washroom: {
      name: 'Washroom',
      translationKey: TRANSLATION_KEYS.WASHROOM,
      images: DEFAULT_IMAGES,
    },
    Outdoor: {
      name: 'Outdoor',
      translationKey: TRANSLATION_KEYS.OUTDOOR,
      images: DEFAULT_IMAGES,
    },
    'Swimming Pool': {
      name: 'Swimming Pool',
      translationKey: TRANSLATION_KEYS.SWIMMING_POOL,
      images: DEFAULT_IMAGES,
    },
    Restaurant: {
      name: 'Restaurant',
      translationKey: TRANSLATION_KEYS.RESTAURANT,
      images: DEFAULT_IMAGES,
    },
  });

  readonly tabs = computed<ReadonlyArray<string>>(() => {
    return Object.keys(this.imageCategories());
  });

  readonly currentCategory = computed<ImageCategory | null>(() => {
    const categories = this.imageCategories();
    const tab = this.activeTab();
    return categories[tab] ?? null;
  });

  readonly allImages = computed<ReadonlyArray<string>>(() => {
    return this.currentCategory()?.images ?? [];
  });

  readonly visibleImages = computed<ReadonlyArray<string>>(() => {
    const images = this.allImages();
    return images.slice(0, UI_CONFIG.MAX_VISIBLE_IMAGES);
  });

  readonly totalImagesCount = computed<number>(() => {
    return this.allImages().length;
  });

  readonly remainingImagesCount = computed<number>(() => {
    const total = this.totalImagesCount();
    return Math.max(0, total - UI_CONFIG.MAX_VISIBLE_IMAGES);
  });

  readonly showMoreOverlay = computed<boolean>(() => {
    return this.totalImagesCount() > UI_CONFIG.MAX_VISIBLE_IMAGES;
  });

  readonly gridClass = computed<string>(() => {
    const count = this.visibleImages().length;
    if (count <= 3) return 'grid-1x3';
    return 'grid-2x3';
  });

  ngOnInit(): void {
    this.hotelId.set(this.route.snapshot.params['id']);
    this.loadHotelData();
  }

  setActiveTab(tab: string): void {
    this.activeTab.set(tab);
  }

  goBack(): void {
    const id = this.hotelId();
    if (id) {
      const currentUrl = this.router.url;
      const newUrl = currentUrl.replace(/\/images\/\d+/, `/details/${id}`);
      this.router.navigateByUrl(newUrl);
    } else {
      this.routingUtil.navigate('hotels/list');
    }
  }

  onSelectRoom(): void {
    const id = this.hotelId();
    if (id) {
      this.routingUtil.navigate(`hotels/details-booking/${id}`);
    }
  }

  openSlider(index: number): void {
    this.selectedImageIndex.set(index);
    this.isSliderOpen.set(true);
  }

  closeSlider(): void {
    this.isSliderOpen.set(false);
  }

  isLastVisibleImage(index: number): boolean {
    return index === this.visibleImages().length - 1;
  }

  shouldShowOverlay(index: number): boolean {
    return this.isLastVisibleImage(index) && this.showMoreOverlay();
  }

  trackByTab(index: number, tab: string): string {
    return tab;
  }

  trackByImage(index: number): number {
    return index;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'assets/FakeImage/hotel1.svg';
    }
  }

  private loadHotelData(): void {
    const hotelHeader = this.hotelDetailsFacade.hotelHeader();
    
    if (hotelHeader) {
      this.hotel.set({
        name: hotelHeader.name,
        id: parseInt(this.hotelId() ?? '1', 10),
      });

      if (hotelHeader.images.length > 0) {
        this.updateCategoryImages('Room', hotelHeader.images);
      }
    }

    this.loading.set(false);
  }

  private updateCategoryImages(category: string, images: ReadonlyArray<string>): void {
    const categories = this.imageCategories();
    const updatedCategory = categories[category];
    
    if (updatedCategory) {
      this.imageCategories.set({
        ...categories,
        [category]: {
          ...updatedCategory,
          images: images,
        },
      });
    }
  }
}
