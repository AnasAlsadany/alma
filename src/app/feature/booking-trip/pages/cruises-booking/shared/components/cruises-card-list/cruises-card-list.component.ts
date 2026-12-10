import { Component, inject, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CruiseMapDrawerComponent } from './cruise-map-drawer/cruise-map-drawer.component';
import {
  resolveIsInPolicy,
  type TravelPolicySource,
} from '../../../../../utils/travel-policy.util';

export interface Hotel {
  id: number;
  name: string;
  location: string;
  image: string;
  images?: string[];
  tags: string[];
  features: string[];
  price: number;
  starRating: string;
  userRating: string;
  refandable?: boolean;
  policy?: TravelPolicySource['policy'];
  is_in_policy?: boolean;
  isInPolicy?: boolean;
}

export interface CruiseItem {
  id: number;
  name: string;
  routeName?: string;
  ship: string;
  nights: number;
  tripType: string;
  roundTripLocation?: string;
  visitingPorts: string[];
  image: string;
  images?: string[];
  price: number;
  currency: string;
  starRating: number;
  userRating: number;
  taxIncluded: boolean;
  hasCorporateFare?: boolean;
  isRecommended?: boolean;
  policy?: TravelPolicySource['policy'];
  is_in_policy?: boolean;
  isInPolicy?: boolean;
}

@Component({
  selector: 'app-cruises-card-list',
  standalone: true,
  imports: [CommonModule, TranslateModule, CruiseMapDrawerComponent],
  templateUrl: './cruises-card-list.component.html',
  styleUrl: './cruises-card-list.component.css'
})
export class CruisesCardListComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Inputs
  hotels = input<Hotel[]>([]);
  cruises = input<CruiseItem[]>([]);
  variant = input<'hotel' | 'cruise'>('hotel');
  layout = input<'list' | 'grid'>('list'); // New input for layout mode
  activeId = input<number | null>(null);   // New input for selected card in grid mode

  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(10);
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  detailsRoute = input<string>('details'); // Default route for hotel details
  sectionTitle = input<string>('HOTEL_LIST.EXPLORE_TOP_HOTELS');
  detailsLabel = input<string>('Amenities'); // Label for details link
  featureIcon = input<string>('fa-solid fa-check'); // Icon class for features
  /** When false, only emits bookNow — parent handles navigation (e.g. cruise booking steps). */
  navigateOnBook = input(true);

  // Outputs
  pageChange = output<number>();
  bookNow = output<number>();
  cardSelect = output<number>(); // New output for card selection in grid mode
  viewDetails = output<number>(); // New output for details click

  // State for image slider
  currentImageIndices = signal<Record<number, number>>({});

  // Map Drawer state
  mapDrawerVisible = signal(false);
  selectedCruiseForMap = signal<CruiseItem | null>(null);

  openMapDrawer(cruise: CruiseItem, event: Event): void {
    event.preventDefault();
    this.selectedCruiseForMap.set(cruise);
    this.mapDrawerVisible.set(true);
  }

  // Computed paginated hotels
  paginatedHotels = computed(() => {
    const allHotels = this.hotels();
    if (this.layout() === 'grid' || !this.showPagination()) {
      return allHotels;
    }
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    const end = start + this.itemsPerPage();
    return allHotels.slice(start, end);
  });

  /** Server returns one page per request — never slice cruise results locally. */
  paginatedCruises = computed(() => this.cruises());

  /** Cruises where isRecommended === true */
  recommendedCruises = computed(() =>
    this.paginatedCruises().filter((c) => c.isRecommended),
  );

  /** Cruises where isRecommended !== true */
  otherCruises = computed(() =>
    this.paginatedCruises().filter((c) => !c.isRecommended),
  );

  /** Toggle visibility of the "Other Cruises" section */
  showOtherCruises = signal(true);

  toggleOtherCruises(): void {
    this.showOtherCruises.update((v) => !v);
  }

  onCardSelect(id: number): void {
    if (this.layout() === 'grid') {
      this.cardSelect.emit(id);
    }
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  onBookNow(itemId: number, event?: Event): void {
    event?.stopPropagation();
    this.bookNow.emit(itemId);

    if (!this.navigateOnBook() || this.variant() === 'cruise') {
      return;
    }

    const currentUrl = this.router.url;
    const urlParts = currentUrl.split('/');
    const basePath = urlParts.slice(0, -1).join('/');
    this.router.navigate([basePath, this.detailsRoute(), itemId]);
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  // Slider Logic
  getCurrentImageIndex(cruiseId: number): number {
    return this.currentImageIndices()[cruiseId] || 0;
  }

  nextImage(cruiseId: number, images: string[], event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    const currentIndex = this.getCurrentImageIndex(cruiseId);
    const newIndex = (currentIndex + 1) % images.length;
    this.currentImageIndices.update(indices => ({ ...indices, [cruiseId]: newIndex }));
  }

  prevImage(cruiseId: number, images: string[], event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    const currentIndex = this.getCurrentImageIndex(cruiseId);
    const newIndex = (currentIndex - 1 + images.length) % images.length;
    this.currentImageIndices.update(indices => ({ ...indices, [cruiseId]: newIndex }));
  }

  tripTypeLabelKey(tripType: string | undefined): string {
    const normalized = (tripType ?? 'one_way')
      .trim()
      .toLowerCase()
      .replace(/-/g, '_');
    return `CRUISE_LIST.TRIP_TYPE_${normalized.toUpperCase()}`;
  }

  hotelIsInPolicy(hotel: Hotel): boolean {
    return resolveIsInPolicy(hotel) ?? true;
  }

  cruiseIsInPolicy(cruise: CruiseItem): boolean {
    return resolveIsInPolicy(cruise) ?? true;
  }
}
