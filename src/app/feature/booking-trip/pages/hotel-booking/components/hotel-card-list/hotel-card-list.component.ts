import { Component, inject, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DialogComponent } from '../../../../shared/ui/dialog/dialog.component';
import { HotelShareDialogComponent } from '../hotel-share-dialog/hotel-share-dialog.component';
import { HotelSearchFacade } from '../../services/state/hotel-search.facade';
import { HotelBookingStateService } from '../../services/state/hotel-booking-state.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import { createDefaultHotelBookingState } from '../../services/models/hotel-booking-state.model';
import { resolveIsInPolicy } from '../../utils';
import type { TravelEntityPolicy } from '../../../../utils/travel-policy.util';

export interface Hotel {
  id: number;
  name: string;
  location: string;
  image: string;
  tags: string[];
  features: string[];
  amenities: string[];
  price: number;
  price_range?: {
    min: number;
    max: number;
    currency: string;
  };
  starRating: string;
  userRating: string;
  currency?: string;
  policy?: TravelEntityPolicy | null;
  is_in_policy?: boolean;
  isInPolicy?: boolean;
  requires_approval?: boolean;
}

@Component({
  selector: 'app-hotel-card-list',
  standalone: true,
  imports: [CommonModule, TranslateModule, DialogComponent, HotelShareDialogComponent],
    templateUrl: './hotel-card-list.component.html',
styleUrl: './hotel-card-list.component.css'
})
export class HotelCardListComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private hotelSearchFacade = inject(HotelSearchFacade);
  private hotelBookingStateService = inject(HotelBookingStateService);
  private routingUtil = inject(RoutingUtil);

  hotels = input.required<Hotel[]>();
  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(10);
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  detailsRoute = input<string>('details');
  sectionTitle = input<string>('HOTEL_LIST.EXPLORE_TOP_HOTELS');

  pageChange = output<number>();
  bookNow = output<number>();

  shareDialogOpen = signal(false);
  selectedHotelForShare = signal<Hotel | null>(null);

  getTopAmenities(hotel: Hotel): string[] {
    if (!hotel || !hotel.amenities || !Array.isArray(hotel.amenities)) {
      return [];
    }
    return hotel.amenities.slice(0, 2);
  }

  paginatedHotels = computed(() => {
    const allHotels = this.hotels();
    if (!this.showPagination()) {
      return allHotels;
    }
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    const end = start + this.itemsPerPage();
    return allHotels.slice(start, end);
  });

  openShareDialog(hotel: Hotel): void {
    this.selectedHotelForShare.set(hotel);
    this.shareDialogOpen.set(true);
  }

  closeShareDialog(): void {
    this.shareDialogOpen.set(false);
    this.selectedHotelForShare.set(null);
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  onBookNow(hotelId: number): void {
    this.bookNow.emit(hotelId);

    const criteria = this.hotelSearchFacade.searchCriteria();
    const state = criteria
      ? {
          checkInDate: criteria.check_in_date || '',
          checkOutDate: criteria.check_out_date || '',
          adults: criteria.adults ?? 1,
          children: criteria.children ?? 0,
          rooms: criteria.rooms ?? 1,
        }
      : createDefaultHotelBookingState();

    this.routingUtil.navigate(`hotels/${this.detailsRoute()}/${hotelId}`, {
      state: this.hotelBookingStateService.stateSnapshot(state),
    });
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  hotelIsInPolicy(hotel: Hotel): boolean {
    return resolveIsInPolicy(hotel) ?? true;
  }

  getFormattedPrice(hotel: Hotel): string {
    if (hotel.price_range &&
        hotel.price_range.min != null &&
        hotel.price_range.max != null &&
        hotel.price_range.min > 0 &&
        hotel.price_range.max > 0) {
      const { min, max, currency } = hotel.price_range;
      return `${min} - ${max} ${currency}`;
    }

    const currency = hotel.currency || 'SAR';
    const price = hotel.price || 0;
    return `${price} ${currency}`;
  }
}
