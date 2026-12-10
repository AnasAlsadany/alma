import { Component, inject, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { TranslateModule } from '@ngx-translate/core';
import { CabsType } from '../../../services';

export interface Cab {
  id: number;
  type: string;
  model: string;
  vehicleName?: string;
  pricing?: { rental?: { per_day?: string; per_km?: string } };
  rating: number;
  /** Rental vs transfer — from search context (`CabsType`), not API vehicle `type`. */
  cabsServiceType?: CabsType;
  /** API `vehicle_image` — preferred for card photo */
  vehicleImage?: string;
  image: string;
  price: number;
  refundable: boolean;
  seats: number;
  bags: number;
  fuelType: string;
  cancellationPolicy: string;
  hasCorporateFare?: boolean;
  corporateFareMessage?: string;
  /** Synced from API `is_recommended` in `CabSearchService` (same value as `is_recommended`). */
  recommended?: boolean;
  /** API flag — sole source for recommended vs other list sections. */
  is_recommended?: boolean | number;
  vehicle_image?: string; // API v2 field (mapped to `vehicleImage` in service)
  /** From API `policy.is_in_policy` (search list). */
  isInPolicy?: boolean;
}

/** True only when API `is_recommended` is true or 1. */
export function cabIsRecommended(cab: Cab): boolean {
  const raw = cab.is_recommended;
  if (raw === true || raw === 1) return true;
  return false;
}

@Component({
  selector: 'app-cab-list-card',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './cab-list-card.component.html',
  styleUrl: './cab-list-card.component.css'
})
export class CabListCardComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly defaultCabImage = 'assets/FakeImage/Cab model.svg';

  // Inputs
  cabs = input.required<Cab[]>();
  showPagination = input<boolean>(true);
  itemsPerPage = input<number>(10);
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  detailsRoute = input<string>('details'); // Default route for cab details
  sectionTitle = input<string>('Available Cabs');
  /** List tab service — passed to details via router `state` (not in URL) */
  bookingServiceType = input<CabsType>(CabsType.Rental);

  // Outputs
  pageChange = output<number>();
  bookNow = output<number>();

  // Recommended section = vehicles with API `is_recommended`
  recommendedCabs = computed(() => this.cabs().filter((cab) => cabIsRecommended(cab)));

  otherCabs = computed(() => this.cabs().filter((cab) => !cabIsRecommended(cab)));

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
    this.router.navigate([basePath, this.detailsRoute(), cabId], {
      state: { cabsServiceType: this.bookingServiceType() },
    });
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  /** API `vehicle_image` is the primary source; then mapped `vehicleImage`; then `image`; then placeholder. */
  cabImageUrl(cab: Cab): string {
    const url = cab.vehicle_image?.trim() || cab.vehicleImage?.trim() || cab.image?.trim();
    return url || this.defaultCabImage;
  }

  onCabImageError(event: Event): void {
    const el = event.target as HTMLImageElement | null;
    if (!el) return;
    if (el.dataset['cabImgFallback'] === '1') return;
    el.dataset['cabImgFallback'] = '1';
    el.src = this.defaultCabImage;
  }

  onCabImageLoad(event: Event): void {
    const el = event.target as HTMLImageElement | null;
    if (el) delete el.dataset['cabImgFallback'];
  }

  /** Prefer API `vehicle_name`; fall back to `model`. */
  vehicleDisplayName(cab: Cab): string {
    const name = cab.vehicleName?.trim();
    return name || cab.model;
  }

  /** e.g. `380-3.80` from `pricing.rental.per_day` / `per_km`. */
  cabPriceDisplay(cab: Cab): string {
    const label = this.formatRentalPriceLabel(cab);
    if (label) {
      return `SAR ${label}`;
    }
    return `SAR ${cab.price}`;
  }

  private formatRentalPriceLabel(cab: Cab): string | null {
    const perDay = cab.pricing?.rental?.per_day;
    const perKm = cab.pricing?.rental?.per_km;
    if (perDay == null || perKm == null || perDay === '' || perKm === '') {
      return null;
    }
    const dayNum = Number(perDay);
    const kmNum = Number(perKm);
    if (Number.isNaN(dayNum) || Number.isNaN(kmNum)) {
      return null;
    }
    const dayPart = Number.isInteger(dayNum) ? String(dayNum) : String(dayNum);
    const kmPart = kmNum.toFixed(2);
    return `${dayPart}-${kmPart}`;
  }

  showOptions = false;
}
