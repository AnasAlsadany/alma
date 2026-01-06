import { Component, computed, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import {
  SearchbarCabComponent,
  SidebarFiltersCabComponent,
  OfflineRequestCabDrawerComponent,
  CabListCardComponent,
  Cab,
  SearchbarTransferCabComponent,
} from '.';
import { NoDataComponent } from '../../../../../../shared/components/no-data/no-data.component';
import { NoCabsDataComponent } from '../../../../../../shared/svg/no-cabs-data/no-cabs-data.component';
import { CAB_BOOKING_MOCK } from '../../cab-booking.mock';

@Component({
  selector: 'app-cab-list',
  standalone: true,
  imports: [
    SearchbarCabComponent,
    SidebarFiltersCabComponent,
    TranslateModule,
    NoDataComponent,
    OfflineRequestCabDrawerComponent,
    CabListCardComponent,
    SearchbarTransferCabComponent,
  ],
  templateUrl: './cab-list.component.html',
  styleUrl: './cab-list.component.css',
})
export class CabListComponent {
  // --- Dependencies & Static Properties ---
  readonly NoCabsDataComponent = NoCabsDataComponent;
  readonly itemsPerPage = 10;

  // --- State Signals ---
  readonly currentPage = signal<number>(1);
  readonly isOfflineRequestDrawerOpen = signal<boolean>(false);
  readonly cabType = signal<'Rental' | 'Transfer'>('Rental');
  readonly cabs = signal<Cab[]>(CAB_BOOKING_MOCK.cabs as unknown as Cab[]);

  // --- Computed Properties ---
  readonly totalPages = computed(() => {
    const otherCabs = this.cabs().filter((cab) => !cab.recommended);
    return Math.ceil(otherCabs.length / this.itemsPerPage);
  });

  // --- Event Handlers ---

  onPageChange(page: number): void {
    this.currentPage.set(page);
    // Here you can fetch new data for the page if needed
  }

  onBookNow(cabId: number): void {
    // Navigation is handled by the shared component
    // You can add additional logic here if needed
    console.log('Booking cab:', cabId);
  }

  onBackToSearch(): void {
    // Navigate back to search or reset filters
    console.log('Back to search');
  }

  onOfflineRequest(): void {
    this.isOfflineRequestDrawerOpen.set(true);
  }

  onOfflineRequestDrawerClose(value: boolean): void {
    this.isOfflineRequestDrawerOpen.set(value);
  }
}

