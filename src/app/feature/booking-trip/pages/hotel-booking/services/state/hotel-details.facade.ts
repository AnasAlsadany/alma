import { Injectable, inject, signal, computed, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of } from 'rxjs';
import { HotelDetailsService } from '../api/hotel-details.service';
import {
  HotelDetails,
  HotelDetailsStatus,
  GetHotelDetailsParams,
  GetHotelRoomsParams,
  OverviewStat,
  HotelAmenities,
  HotelDetailsError,
  SimilarHotel,
  HotelReviewsData,
  LocationMapData,
  SimilarHotelDto,
  ReviewStatsDto,
  HotelRoom,
} from '../models/hotel-details.models';

@Injectable({
  providedIn: 'root',
})
export class HotelDetailsFacade {
  private readonly detailsService = inject(HotelDetailsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _hotel = signal<HotelDetails | null>(null);
  private readonly _similarHotels = signal<SimilarHotelDto[]>([]);
  private readonly _reviewStats = signal<ReviewStatsDto | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  private readonly _rooms = signal<HotelRoom[]>([]);
  private readonly _roomsLoading = signal<boolean>(false);
  private readonly _roomsError = signal<string | null>(null);

  readonly hotel = this._hotel.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly rooms = this._rooms.asReadonly();
  readonly roomsLoading = this._roomsLoading.asReadonly();
  readonly roomsError = this._roomsError.asReadonly();

  readonly status = computed<HotelDetailsStatus>(() => {
    if (this._loading()) return 'loading';
    if (this._error()) return 'error';
    if (this._hotel()) return 'success';
    return 'idle';
  });

  readonly isLoaded = computed(() => this._hotel() !== null && !this._loading());

  readonly hotelHeader = computed(() => {
    const hotel = this._hotel();
    if (!hotel) return null;

    return {
      name: hotel.name,
      location: hotel.location.displayAddress,
      rating: hotel.starRating,
      reviewCount: hotel.totalReviews,
      images: hotel.images.length > 0 ? hotel.images : [hotel.thumbnail],
      description: hotel.description,
    };
  });

  readonly overviewStats = computed<OverviewStat[]>(() => {
    const hotel = this._hotel();
    if (!hotel) return [];

    return [
      {
        label: this.getRatingLabel(hotel.guestRating),
        subLabel: `(${hotel.totalReviews} reviews)`,
        icon: hotel.guestRating.toFixed(1),
        isRating: true,
      },
      {
        label: 'Check-in',
        subLabel: hotel.checkInTime,
        icon: 'fa-solid fa-clock',
        isImage: false,
      },
      {
        label: 'Check-out',
        subLabel: hotel.checkOutTime,
        icon: 'fa-solid fa-right-from-bracket',
        isImage: false,
      },
      {
        label: hotel.isRefundable ? 'Refundable' : 'Non-Refundable',
        icon: hotel.isRefundable ? 'fa-solid fa-check-circle' : 'fa-solid fa-times-circle',
        isImage: false,
      },
    ];
  });

  readonly amenities = computed<HotelAmenities>(() => {
    const hotel = this._hotel();
    if (!hotel) {
      return { popular: [], basic: [], general: [], transfer: [], food: [] };
    }

    return {
      popular: hotel.amenities.slice(0, 4),
      basic: hotel.facilities.filter((f) =>
        ['wifi', 'parking', '24h_front_desk', 'housekeeping'].some((key) =>
          f.toLowerCase().includes(key.replace('_', ' '))
        )
      ),
      general: hotel.facilities.filter((f) =>
        ['luggage', 'concierge', 'multilingual', 'tour'].some((key) =>
          f.toLowerCase().includes(key)
        )
      ),
      transfer: hotel.facilities.filter((f) =>
        ['transfer', 'airport', 'railway', 'shuttle'].some((key) =>
          f.toLowerCase().includes(key)
        )
      ),
      food: hotel.foodDining,
    };
  });

  readonly locationData = computed<LocationMapData | null>(() => {
    const hotel = this._hotel();
    if (!hotel) return null;

    return {
      latitude: hotel.location.latitude,
      longitude: hotel.location.longitude,
      address: hotel.location.displayAddress,
      distanceToCenter: hotel.location.distanceToCenter,
      price: hotel.priceFrom,
      currency: hotel.currency,
    };
  });

  readonly similarProperties = computed<SimilarHotel[]>(() => {
    const hotels = this._similarHotels();
    return hotels.map((h) => ({
      id: h.id,
      name: h.name,
      location: h.location?.city ? `${h.location.city}, ${h.location.country}` : '',
      image: h.thumbnail,
      rating: h.star_rating,
      userRating: h.guest_rating,
      price: h.price_from,
      currency: h.currency,
      isInPolicy: this.resolveSimilarHotelInPolicy(h),
    }));
  });

  private resolveSimilarHotelInPolicy(hotel: SimilarHotelDto): boolean {
    if (hotel.policy != null && typeof hotel.policy.is_in_policy === 'boolean') {
      return hotel.policy.is_in_policy;
    }
    if (typeof hotel.is_in_policy === 'boolean') {
      return hotel.is_in_policy;
    }
    return false;
  }

  readonly reviewsData = computed<HotelReviewsData>(() => {
    const stats = this._reviewStats();
    const hotel = this._hotel();

    const rating = (stats?.average_rating && stats.average_rating > 0)
      ? stats.average_rating
      : (hotel?.guestRating || 0);

    const count = (stats?.total_reviews && stats.total_reviews > 0)
      ? stats.total_reviews
      : (hotel?.totalReviews || 0);

    const starRating = hotel?.starRating || 0;

    const items = hotel?.reviews && hotel.reviews.length > 0
      ? hotel.reviews
      : [];

    return {
      rating,
      starRating,
      count,
      verdict: this.getRatingLabel(rating),
      items,
    };
  });

  readonly priceDisplay = computed(() => {
    const hotel = this._hotel();
    if (!hotel) return '';

    const { min, max, currency } = hotel.roomsSummary.priceRange;
    if (min && max && min !== max) {
      return `${min} - ${max} ${currency}`;
    }
    return `${hotel.priceFrom} ${hotel.currency}`;
  });

  loadHotelDetails(params: GetHotelDetailsParams): void {
    this._loading.set(true);
    this._error.set(null);

    this.detailsService
      .getHotelDetails(params)
      .pipe(
        catchError((error: HotelDetailsError) => {
          this._error.set(error.message || 'Failed to load hotel details');
          return of(null);
        }),
        finalize(() => this._loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        if (response) {
          this._hotel.set(response.hotel);
          this._similarHotels.set(response.similarHotels || []);
          this._reviewStats.set(response.reviewStats || null);
        }
      });
  }

  loadHotelRooms(params: GetHotelRoomsParams): void {
    this._roomsLoading.set(true);
    this._roomsError.set(null);

    this.detailsService
      .getHotelRooms(params)
      .pipe(
        catchError((error: HotelDetailsError) => {
          this._roomsError.set(error.message || 'Failed to load rooms');
          return of([]);
        }),
        finalize(() => this._roomsLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((rooms) => {
        this._rooms.set(rooms);
      });
  }

  clearError(): void {
    this._error.set(null);
  }

  clearRoomsError(): void {
    this._roomsError.set(null);
  }

  reset(): void {
    this._hotel.set(null);
    this._similarHotels.set([]);
    this._reviewStats.set(null);
    this._rooms.set([]);
    this._loading.set(false);
    this._roomsLoading.set(false);
    this._error.set(null);
    this._roomsError.set(null);
  }

  refresh(params: GetHotelDetailsParams): void {
    this.loadHotelDetails(params);
  }

  private getRatingLabel(rating: number): string {
    if (rating >= 4.5) return 'Awesome';
    if (rating >= 4.0) return 'Very Good';
    if (rating >= 3.5) return 'Good';
    if (rating >= 3.0) return 'Fair';
    return 'Average';
  }
}
