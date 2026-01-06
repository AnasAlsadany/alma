import { Component, inject, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { TranslateModule } from '@ngx-translate/core';

export interface Cab {
  id: number;
  type: string;
  model: string;
  rating: number;
  image: string;
  price: number;
  refundable: boolean;
  seats: number;
  bags: number;
  fuelType: string;
  cancellationPolicy: string;
  hasCorporateFare?: boolean;
  corporateFareMessage?: string;
  recommended?: boolean;
}

@Component({
  selector: 'app-cab-list-card',
  standalone: true,
  imports: [CommonModule, FormsModule, CheckboxInputComponent, TranslateModule],
  templateUrl: './cab-list-card.component.html',
  styleUrl: './cab-list-card.component.css'
})
export class CabListCardComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Inputs
  cabs = input.required<Cab[]>();
  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(10);
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  detailsRoute = input<string>('details'); // Default route for cab details
  sectionTitle = input<string>('Available Cabs');

  // Outputs
  pageChange = output<number>();
  bookNow = output<number>();

  // Computed recommended and other cabs
  recommendedCabs = computed(() => {
    return this.cabs().filter(cab => cab.recommended === true);
  });

  otherCabs = computed(() => {
    return this.cabs().filter(cab => !cab.recommended);
  });

  // Computed paginated other cabs
  paginatedOtherCabs = computed(() => {
    const otherCabsList = this.otherCabs();
    if (!this.showPagination()) {
      return otherCabsList;
    }
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    const end = start + this.itemsPerPage();
    return otherCabsList.slice(start, end);
  });

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  onBookNow(cabId: number): void {
    this.bookNow.emit(cabId);

    // Navigate to details route relative to current route
    const currentUrl = this.router.url;
    const urlParts = currentUrl.split('/');
    // Find the base path (before 'list')
    const basePath = urlParts.slice(0, -1).join('/');
    this.router.navigate([basePath, this.detailsRoute(), cabId]);
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  showOptions = false;
}
