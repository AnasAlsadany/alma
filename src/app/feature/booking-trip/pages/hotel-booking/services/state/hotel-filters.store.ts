import { Injectable, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { HotelFiltersService } from '../api/hotel-filters.service';
import { 
  HotelFiltersData, 
  ActiveFilters, 
  AccordionState,
  FilterChangeEvent 
} from '../models/hotel-filters.models';
import { tap, catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HotelFiltersStore {
  private readonly filtersService = inject(HotelFiltersService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly _availableFilters = signal<HotelFiltersData | null>(null);
  private readonly _activeFilters = signal<ActiveFilters>({});
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  
  private readonly _accordionState = signal<AccordionState>({
    providers: true,
    locations: false,
    hotel_types: false,
    star_ratings: true,
    amenities: false,
    food_dining: false,
    facilities: false,
    room_types: false,
    bed_types: false,
    room_amenities: false,
    price: true,
    guest_rating: false,
    distance_to_center: false,
    guests: false,
    boolean_filters: false
  });

  readonly availableFilters = this._availableFilters.asReadonly();
  readonly activeFilters = this._activeFilters.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly accordionState = this._accordionState.asReadonly();

  readonly hasActiveFilters = computed(() => {
    const filters = this._activeFilters();
    return Object.keys(filters).length > 0;
  });

  readonly activeFiltersCount = computed(() => {
    const filters = this._activeFilters();
    let count = 0;
    
    if (filters.provider_ids?.length) count++;
    if (filters.amenities?.length) count++;
    if (filters.food_dining?.length) count++;
    if (filters.facilities?.length) count++;
    if (filters.room_amenities?.length) count++;
    if (filters.star_ratings?.length) count++;
    
    if (filters.location_id) count++;
    if (filters.hotel_type) count++;
    if (filters.room_type) count++;
    if (filters.bed_type) count++;
    
    if (filters.min_price || filters.max_price) count++;
    
    if (filters.min_guest_rating) count++;
    if (filters.max_distance_to_center) count++;
    
    if (filters.is_featured) count++;
    if (filters.is_in_policy) count++;
    if (filters.is_refundable) count++;
    
    return count;
  });

  loadFilters(forceRefresh: boolean = false): void {
    this._loading.set(true);
    this._error.set(null);

    this.filtersService.getFilters(forceRefresh).pipe(
      tap(filters => {
        this._availableFilters.set(filters);
        // Ensure we always send a valid sort_by (ex: "price_asc") once filters are loaded.
        const defaultSort = filters?.sort_options?.default;
        if (defaultSort && !this._activeFilters().sort_by) {
          this._activeFilters.update(current => ({ ...current, sort_by: defaultSort }));
        }
        this._loading.set(false);
        this._error.set(null);
      }),
      catchError(error => {
        this._loading.set(false);
        this._error.set(error.message || 'Failed to load filters');
        return of(null);
      })
    ).subscribe();
  }

  updateFilter(filterType: keyof ActiveFilters, value: any): void {
    this._activeFilters.update(filters => ({
      ...filters,
      [filterType]: value
    }));
  }

  updateFilters(filters: Partial<ActiveFilters>): void {
    this._activeFilters.update(current => ({
      ...current,
      ...filters
    }));
  }

  resetFilters(): void {
    const availableFilters = this._availableFilters();
    
    const defaultSort = availableFilters?.sort_options?.default;
    
    this._activeFilters.set(
      defaultSort ? { sort_by: defaultSort } : {}
    );
  }

  toggleAccordion(section: keyof AccordionState): void {
    this._accordionState.update(state => ({
      ...state,
      [section]: !state[section]
    }));
  }

  loadFiltersFromUrl(): void {
    const queryParams = this.route.snapshot.queryParams;
    const filters: ActiveFilters = {};

    if (queryParams['provider_id']) {
      filters.provider_ids = Array.isArray(queryParams['provider_id']) 
        ? queryParams['provider_id'].map(Number)
        : [Number(queryParams['provider_id'])];
    }
    if (queryParams['amenities']) {
      filters.amenities = Array.isArray(queryParams['amenities'])
        ? queryParams['amenities']
        : [queryParams['amenities']];
    }
    if (queryParams['food_dining']) {
      filters.food_dining = Array.isArray(queryParams['food_dining'])
        ? queryParams['food_dining']
        : [queryParams['food_dining']];
    }
    if (queryParams['facilities']) {
      filters.facilities = Array.isArray(queryParams['facilities'])
        ? queryParams['facilities']
        : [queryParams['facilities']];
    }
    if (queryParams['room_amenities']) {
      filters.room_amenities = Array.isArray(queryParams['room_amenities'])
        ? queryParams['room_amenities']
        : [queryParams['room_amenities']];
    }
    if (queryParams['star_rating']) {
      filters.star_ratings = Array.isArray(queryParams['star_rating'])
        ? queryParams['star_rating'].map(Number)
        : [Number(queryParams['star_rating'])];
    }

    if (queryParams['location_id']) {
      filters.location_id = Number(queryParams['location_id']);
    }
    if (queryParams['hotel_type']) {
      filters.hotel_type = queryParams['hotel_type'];
    }
    if (queryParams['room_type']) {
      filters.room_type = queryParams['room_type'];
    }
    if (queryParams['bed_type']) {
      filters.bed_type = queryParams['bed_type'];
    }

    if (queryParams['min_price']) {
      filters.min_price = Number(queryParams['min_price']);
    }
    if (queryParams['max_price']) {
      filters.max_price = Number(queryParams['max_price']);
    }

    if (queryParams['min_guest_rating']) {
      filters.min_guest_rating = Number(queryParams['min_guest_rating']);
    }
    if (queryParams['max_distance_to_center']) {
      filters.max_distance_to_center = Number(queryParams['max_distance_to_center']);
    }

    if (queryParams['adults']) {
      filters.adults = Number(queryParams['adults']);
    }
    if (queryParams['children']) {
      filters.children = Number(queryParams['children']);
    }
    if (queryParams['infants']) {
      filters.infants = Number(queryParams['infants']);
    }

    if (queryParams['is_featured']) {
      filters.is_featured = queryParams['is_featured'] === 'true' || queryParams['is_featured'] === '1';
    }
    if (queryParams['is_in_policy']) {
      filters.is_in_policy = queryParams['is_in_policy'] === 'true' || queryParams['is_in_policy'] === '1';
    }
    if (queryParams['is_refundable']) {
      filters.is_refundable = queryParams['is_refundable'] === 'true' || queryParams['is_refundable'] === '1';
    }

    if (queryParams['sort_by']) {
      filters.sort_by = queryParams['sort_by'];
    }

    if (queryParams['search']) {
      filters.search = queryParams['search'];
    }

    this._activeFilters.set(filters);
  }
}
