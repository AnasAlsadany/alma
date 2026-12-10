import { Component, inject, OnInit, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { take } from 'rxjs/operators';

import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { HotelFiltersStore, HotelSearchService, HotelSearchStore } from '../../../../services';


@Component({
  selector: 'app-filters-sidebar-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
    InputTextComponent
  ],
  templateUrl: './filters-sidebar-list.component.html',
  styleUrl: './filters-sidebar-list.component.css'
})
export class FiltersSidebarListComponent implements OnInit {
  private readonly filtersStore = inject(HotelFiltersStore);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly hotelSearchStore = inject(HotelSearchStore);

  protected readonly Number = Number;
  protected readonly String = String;

  readonly availableFilters = this.filtersStore.availableFilters;
  readonly activeFilters = this.filtersStore.activeFilters;
  readonly loading = this.filtersStore.loading;
  readonly error = this.filtersStore.error;
  readonly accordionState = this.filtersStore.accordionState;
  readonly hasActiveFilters = this.filtersStore.hasActiveFilters;
  readonly activeFiltersCount = this.filtersStore.activeFiltersCount;

  readonly sortOptions = computed<SelectOption[]>(() => {
    const filters = this.availableFilters();
    if (!filters?.sort_options) return [];

    return filters.sort_options.options.map(opt => ({
      value: opt.value,
      label: opt.label
    }));
  });

  readonly priceRange = computed(() => {
    const filters = this.availableFilters();
    const price = filters?.numeric_filters?.price;
    
    return {
      min: price?.min || 0,
      max: price?.max || 5000,
      currency: price?.currency || 'SAR',
      currentMin: this.activeFilters().min_price || price?.min || 0,
      currentMax: this.activeFilters().max_price || price?.max || 5000
    };
  });

  readonly providers = computed(() => {
    const filters = this.availableFilters();
    return filters?.providers?.options || [];
  });

  readonly locations = computed(() => {
    const filters = this.availableFilters();
    return filters?.locations?.options || [];
  });

  readonly hotelTypes = computed(() => {
    const filters = this.availableFilters();
    return filters?.hotel_types?.options || [];
  });

  readonly starRatings = computed(() => {
    const filters = this.availableFilters();
    return filters?.star_ratings?.options || [];
  });

  readonly amenities = computed(() => {
    const filters = this.availableFilters();
    return filters?.amenities?.options || [];
  });

  readonly foodDining = computed(() => {
    const filters = this.availableFilters();
    return filters?.food_dining?.options || [];
  });

  readonly facilities = computed(() => {
    const filters = this.availableFilters();
    return filters?.facilities?.options || [];
  });

  readonly roomTypes = computed(() => {
    const filters = this.availableFilters();
    return filters?.room_types?.options || [];
  });

  readonly bedTypes = computed(() => {
    const filters = this.availableFilters();
    return filters?.bed_types?.options || [];
  });

  readonly roomAmenities = computed(() => {
    const filters = this.availableFilters();
    return filters?.room_amenities?.options || [];
  });

  readonly booleanFilters = computed(() => {
    const filters = this.availableFilters();
    return filters?.boolean_filters || null;
  });

  readonly guestRating = computed(() => {
    const filters = this.availableFilters();
    return filters?.numeric_filters?.guest_rating || null;
  });

  readonly distanceToCenter = computed(() => {
    const filters = this.availableFilters();
    return filters?.numeric_filters?.distance_to_center || null;
  });

  readonly guests = computed(() => {
    const filters = this.availableFilters();
    return filters?.numeric_filters?.guests || null;
  });

  ngOnInit(): void {
    this.filtersStore.loadFilters();
    this.filtersStore.loadFiltersFromUrl();
  }

  onSortChange(sortBy: string): void {
    this.filtersStore.updateFilter('sort_by', sortBy);
  }

  onSearchChange(search: string): void {
    this.filtersStore.updateFilter('search', search);
  }

  onProviderToggle(providerId: number, checked: boolean): void {
    const current = this.activeFilters().provider_ids || [];
    const updated = checked
      ? [...current, providerId]
      : current.filter(id => id !== providerId);
    
    this.filtersStore.updateFilter('provider_ids', updated.length ? updated : undefined);
  }

  onLocationChange(locationId: number | null): void {
    this.filtersStore.updateFilter('location_id', locationId || undefined);
  }

  onHotelTypeChange(hotelType: string | null): void {
    this.filtersStore.updateFilter('hotel_type', hotelType || undefined);
  }

  onStarRatingToggle(rating: number, checked: boolean): void {
    const current = this.activeFilters().star_ratings || [];
    const updated = checked
      ? [...current, rating]
      : current.filter(r => r !== rating);
    
    this.filtersStore.updateFilter('star_ratings', updated.length ? updated : undefined);
  }

  onAmenityToggle(amenity: string, checked: boolean): void {
    const current = this.activeFilters().amenities || [];
    const updated = checked
      ? [...current, amenity]
      : current.filter(a => a !== amenity);
    
    this.filtersStore.updateFilter('amenities', updated.length ? updated : undefined);
  }

  onFoodDiningToggle(option: string, checked: boolean): void {
    const current = this.activeFilters().food_dining || [];
    const updated = checked
      ? [...current, option]
      : current.filter(o => o !== option);
    
    this.filtersStore.updateFilter('food_dining', updated.length ? updated : undefined);
  }

  onFacilityToggle(facility: string, checked: boolean): void {
    const current = this.activeFilters().facilities || [];
    const updated = checked
      ? [...current, facility]
      : current.filter(f => f !== facility);
    
    this.filtersStore.updateFilter('facilities', updated.length ? updated : undefined);
  }

  onRoomTypeChange(roomType: string | null): void {
    this.filtersStore.updateFilter('room_type', roomType || undefined);
  }

  onBedTypeChange(bedType: string | null): void {
    this.filtersStore.updateFilter('bed_type', bedType || undefined);
  }

  onRoomAmenityToggle(amenity: string, checked: boolean): void {
    const current = this.activeFilters().room_amenities || [];
    const updated = checked
      ? [...current, amenity]
      : current.filter(a => a !== amenity);
    
    this.filtersStore.updateFilter('room_amenities', updated.length ? updated : undefined);
  }

  onPriceChange(min: number, max: number): void {
    this.filtersStore.updateFilters({
      min_price: min,
      max_price: max
    });
  }

  onGuestRatingChange(rating: number): void {
    this.filtersStore.updateFilter('min_guest_rating', rating);
  }

  onDistanceChange(distance: number): void {
    this.filtersStore.updateFilter('max_distance_to_center', distance);
  }

  onGuestsChange(adults?: number, children?: number, infants?: number): void {
    this.filtersStore.updateFilters({
      adults: adults || undefined,
      children: children || undefined,
      infants: infants || undefined
    });
  }

  onBooleanFilterToggle(filterType: 'is_featured' | 'is_in_policy' | 'is_refundable', checked: boolean): void {
    this.filtersStore.updateFilter(filterType, checked || undefined);
  }

  resetFilters(): void {
    this.filtersStore.resetFilters();
  }

  toggle(section: string): void {
    this.filtersStore.toggleAccordion(section as any);
  }

  exploreMap(): void {
    const criteria = this.hotelSearchStore.searchCriteria();
    const filters = this.filtersStore.activeFilters();
    
    if (!this.hotelSearchStore.hasValidSearch()) {
      // If no valid search criteria, just navigate without search
      const currentUrl = this.router.url;
      const urlParts = currentUrl.split('?');
      const path = urlParts[0].replace(/\/list$/, '/explore-map');
      const query = urlParts[1] ? `?${urlParts[1]}` : '';
      this.router.navigateByUrl(path + query);
      return;
    }

    // Build search request from criteria and filters
    const searchRequest = {
      ...criteria,
      ...filters
    };

    // Call search service to get hotels with latitude/longitude
    this.hotelSearchService.search(searchRequest)
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          // Navigate to explore-map page
          // The response contains hotels with latitude/longitude
          const currentUrl = this.router.url;
          const urlParts = currentUrl.split('?');
          const path = urlParts[0].replace(/\/list$/, '/explore-map');
          const query = urlParts[1] ? `?${urlParts[1]}` : '';
          this.router.navigateByUrl(path + query);
        },
        error: (error) => {
          // Navigate anyway even if search fails
          const currentUrl = this.router.url;
          const urlParts = currentUrl.split('?');
          const path = urlParts[0].replace(/\/list$/, '/explore-map');
          const query = urlParts[1] ? `?${urlParts[1]}` : '';
          this.router.navigateByUrl(path + query);
        }
      });
  }

  isProviderSelected(providerId: number): boolean {
    return this.activeFilters().provider_ids?.includes(providerId) || false;
  }

  isStarRatingSelected(rating: number): boolean {
    return this.activeFilters().star_ratings?.includes(rating) || false;
  }

  isAmenitySelected(amenity: string): boolean {
    return this.activeFilters().amenities?.includes(amenity) || false;
  }

  isFoodDiningSelected(option: string): boolean {
    return this.activeFilters().food_dining?.includes(option) || false;
  }

  isFacilitySelected(facility: string): boolean {
    return this.activeFilters().facilities?.includes(facility) || false;
  }

  isRoomAmenitySelected(amenity: string): boolean {
    return this.activeFilters().room_amenities?.includes(amenity) || false;
  }
}
