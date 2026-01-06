import { Component, computed, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import {
  SearchbarHotelListComponent,
  FiltersSidebarListComponent,
  OfflineRequestHotelDrawerComponent
} from '.';
import {
  HotelMainCardListComponent,
  Hotel,
} from '../../../../shared/business/hotel-main-card-list/hotel-main-card-list.component';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoDataHotelsComponent } from '../../../../../../shared/svg/no-data-hotels/no-data-hotels.component';
import { HOTEL_BOOKING_MOCK } from '../../hotel-booking.mock';

@Component({
  selector: 'app-hotels-list',
  standalone: true,
  imports: [
    SearchbarHotelListComponent,
    FiltersSidebarListComponent,
    HotelMainCardListComponent,
    TranslateModule,
    NoDataComponent,
    OfflineRequestHotelDrawerComponent,
  ],
  templateUrl: './hotels-list.component.html',
  styleUrl: './hotels-list.component.css',
})
export class HotelsListComponent {
  // Dependencies
  readonly NoDataHotelsComponent = NoDataHotelsComponent;

  // Pagination State
  readonly currentPage = signal<number>(1);
  readonly itemsPerPage = 10;

  // UI State
  readonly isOfflineRequestDrawerOpen = signal<boolean>(false);

  // Data State
  readonly hotels = signal<Hotel[]>(HOTEL_BOOKING_MOCK.hotels as unknown as Hotel[]);
  // readonly hotels = signal<Hotel[]>([]); // Uncomment to test empty state

  // Computed Properties
  readonly totalPages = computed(() =>
    Math.ceil(this.hotels().length / this.itemsPerPage)
  );

  // --- Event Handlers ---

  onPageChange(page: number): void {
    this.currentPage.set(page);
    // TODO: Implement data fetching for the new page if server-side pagination is used
  }

  onBookNow(hotelId: number): void {
    // Navigation logic is currently handled by the child component or router
    console.log('Booking hotel:', hotelId);
  }

  onBackToSearch(): void {
    // Logic to reset filters or navigate back to main search
    console.log('Back to search');
  }

  /**
   * Opens the offline request drawer
   */
  onOfflineRequest(): void {
    this.isOfflineRequestDrawerOpen.set(true);
  }

  /**
   * Updates the drawer visibility state
   * @param isOpen - The new open state of the drawer
   */
  onOfflineRequestDrawerClose(isOpen: boolean): void {
    this.isOfflineRequestDrawerOpen.set(isOpen);
  }
}
