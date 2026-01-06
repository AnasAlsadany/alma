import { Component, inject, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

export interface Hotel {
  id: number;
  name: string;
  location: string;
  image: string;
  tags: string[];
  features: string[];
  price: number;
  starRating: string;
  userRating: string;
}

@Component({
  selector: 'app-hotel-main-card-list',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-main-card-list.component.html',
  styleUrl: './hotel-main-card-list.component.css'
})
export class HotelMainCardListComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Inputs
  hotels = input.required<Hotel[]>();
  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(10);
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  detailsRoute = input<string>('details'); // Default route for hotel details
  sectionTitle = input<string>('HOTEL_LIST.EXPLORE_TOP_HOTELS');

  // Outputs
  pageChange = output<number>();
  bookNow = output<number>();

  // Computed paginated hotels
  paginatedHotels = computed(() => {
    const allHotels = this.hotels();
    if (!this.showPagination()) {
      return allHotels;
    }
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    const end = start + this.itemsPerPage();
    return allHotels.slice(start, end);
  });

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  onBookNow(hotelId: number): void {
    this.bookNow.emit(hotelId);

    // Navigate to details route relative to current route
    const currentUrl = this.router.url;
    const urlParts = currentUrl.split('/');
    // Find the base path (before 'list' or 'explore-map')
    const basePath = urlParts.slice(0, -1).join('/');
    this.router.navigate([basePath, this.detailsRoute(), hotelId]);
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }
}
