import { Component, OnInit, OnDestroy, inject, signal, computed, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

import {
  HotelHeaderComponent,
  HotelNavTabsComponent,
  HotelOverviewSectionComponent,
  HotelAmenitiesSectionComponent,
  HotelRoomsSectionComponent,
  HotelLocationMapComponent,
  HotelReviewsSectionComponent,
  HotelSimilarPropertiesComponent
} from '.';

import { HotelDetailsFacade } from '../../services/state/hotel-details.facade';
import { HotelSearchFacade } from '../../services/state/hotel-search.facade';
import { HotelSearchStore } from '../../services/state/hotel-search.store';
import { HotelBookingStateService } from '../../services/state/hotel-booking-state.service';
import { ToastNotificationService } from 'src/app/shared/services/toast-notification.service';
import { HOTEL_BOOKING_MOCK } from '../../hotel-booking.mock';

import {
  HotelHeaderData,
  OverviewStat,
  HotelAmenities,
  HotelRoom,
  HotelReviews,
  SimilarProperty,
  LocationData,
  EMPTY_HOTEL_HEADER,
  EMPTY_HOTEL_AMENITIES,
  EMPTY_HOTEL_REVIEWS,
} from './models/hotel-details-view.models';

import {
  HOTEL_DETAILS_TRANSLATION_KEYS,
  DEFAULT_SEARCH_PARAMS,
  SECTION_IDS,
} from './constants/hotel-details.constants';
import {
  GetHotelDetailsParams,
  GetHotelRoomsParams,
} from '../../services/models/hotel-details.models';

@Component({
  selector: 'app-hotel-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    HotelHeaderComponent,
    HotelNavTabsComponent,
    HotelOverviewSectionComponent,
    HotelAmenitiesSectionComponent,
    HotelRoomsSectionComponent,
    HotelLocationMapComponent,
    HotelReviewsSectionComponent,
    HotelSimilarPropertiesComponent
  ],
  templateUrl: './hotel-details.component.html',
  styleUrl: './hotel-details.component.css'
})
export class HotelDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hotelDetailsFacade = inject(HotelDetailsFacade);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly hotelBookingStateService = inject(HotelBookingStateService);
  private readonly toastService = inject(ToastNotificationService);
  private readonly translateService = inject(TranslateService);

  readonly loading = this.hotelDetailsFacade.loading;
  readonly error = this.hotelDetailsFacade.error;
  readonly status = this.hotelDetailsFacade.status;
  readonly roomsLoading = this.hotelDetailsFacade.roomsLoading;
  readonly retryCount = signal<number>(0);
  private readonly maxRetries = 3;

  readonly sectionIds = SECTION_IDS;

  readonly hotel = computed<HotelHeaderData>(() => {
    const header = this.hotelDetailsFacade.hotelHeader();
    if (header) {
      return {
        name: header.name,
        location: header.location,
        rating: header.rating,
        reviewCount: header.reviewCount,
        images: [...header.images],
        description: header.description,
      };
    }

    const mock = HOTEL_BOOKING_MOCK.hotelDetails;
    return {
      name: mock.name,
      location: mock.location,
      rating: mock.rating,
      reviewCount: mock.reviewCount,
      images: [...mock.images],
      description: mock.description,
    };
  });

  readonly overviewStats = computed<ReadonlyArray<OverviewStat>>(() => {
    const stats = this.hotelDetailsFacade.overviewStats();
    if (stats.length > 0) {
      return stats;
    }
    return HOTEL_BOOKING_MOCK.overviewStats.map(stat => ({ ...stat }));
  });

  readonly amenities = computed<HotelAmenities>(() => {
    const amenitiesData = this.hotelDetailsFacade.amenities();
    const hasData = amenitiesData.popular.length > 0 || amenitiesData.food.length > 0;

    if (hasData) {
      return amenitiesData;
    }

    const mock = HOTEL_BOOKING_MOCK.amenities;
    return {
      popular: [...mock.popular],
      basic: [...mock.basic],
      general: [...mock.general],
      transfer: [...mock.transfer],
      food: [...mock.food],
    };
  });

  readonly rooms = computed<ReadonlyArray<HotelRoom>>(() => {
    const roomsData = this.hotelDetailsFacade.rooms();
    if (roomsData.length > 0) {
      return roomsData;
    }
    return HOTEL_BOOKING_MOCK.rooms.map(room => ({
      id: room.id,
      name: room.name,
      image: room.image,
      features: [...room.features],
      options: room.options.map(opt => ({
        name: opt.name,
        refundable: opt.refundable,
        inclusions: [...opt.inclusions],
        price: opt.price,
        currency: opt.currency,
        taxIncluded: opt.taxIncluded,
        packageType: 'standard', // Added missing property
      })),
      description: 'Room description', // Added missing property
      bedType: 'King Bed', // Added missing property
      roomSize: '30m²', // Added missing property
      maxAdults: 2, // Added missing property
      maxChildren: 1, // Added missing property
      isRefundable: false, // Added missing property
      cancellationPolicy: { // Added missing property
        policyName: 'Non-Refundable',
        summary: 'Non-Refundable',
        description: 'No refund upon cancellation',
        isRefundable: false,
        noShowPenalty: { percentage: 100, notes: '' },
        cancellationRules: [],
        modificationPolicy: {
          allowsModifications: false,
          modificationFeePercentage: 0,
          modificationFeeFixed: 0,
          freeModificationsCount: 0,
          notes: '',
          feeDisplay: '',
        },
        refundInfo: { processingDays: 0, method: null },
        specialConditions: [],
        termsAndConditions: [],
      },
    }));
  });

  readonly locationData = computed<LocationData | null>(() => {
    return this.hotelDetailsFacade.locationData();
  });

  readonly reviews = computed<HotelReviews>(() => {
    const reviewsData = this.hotelDetailsFacade.reviewsData();

    if (reviewsData.rating > 0) {
      return {
        rating: reviewsData.rating,
        starRating: reviewsData.starRating || 5,
        count: reviewsData.count,
        verdict: reviewsData.verdict,
        items: reviewsData.items.length > 0
          ? reviewsData.items.map(item => ({ ...item }))
          : HOTEL_BOOKING_MOCK.reviews.items.map(item => ({ ...item })),
      };
    }

    const mock = HOTEL_BOOKING_MOCK.reviews;
    return {
      rating: mock.rating,
      starRating: 5,
      count: mock.count,
      verdict: mock.verdict,
      items: mock.items.map(item => ({ ...item })),
    };
  });

  readonly similarProperties = computed<ReadonlyArray<SimilarProperty>>(() => {
    const properties = this.hotelDetailsFacade.similarProperties();
    if (properties.length > 0) {
      return properties;
    }

    return HOTEL_BOOKING_MOCK.similarProperties.map(p => ({
      id: p.id,
      name: p.name,
      location: p.location,
      image: p.image,
      rating: p.rating,
      userRating: p.userRating,
      price: p.price,
      currency: 'SAR', // Added missing property
    }));
  });

  readonly showContent = computed<boolean>(() => {
    return !this.loading() || this.hotel().name.length > 0;
  });

  readonly showError = computed<boolean>(() => {
    return this.error() !== null && !this.loading();
  });

  /** Hotel-level policy from details API — shared by all room cards. */
  readonly hotelIsInPolicy = computed<boolean>(() => {
    const hotel = this.hotelDetailsFacade.hotel();
    if (!hotel) {
      return true;
    }
    return hotel.isInPolicy ?? true;
  });

  ngOnInit(): void {
    this.loadHotelDetails();
  }

  ngOnDestroy(): void {}

  retry(): void {
    const currentRetry = this.retryCount();

    if (currentRetry >= this.maxRetries) {
      this.toastService.error({
        messageKey: HOTEL_DETAILS_TRANSLATION_KEYS.ERROR_LOADING_DETAILS,
      });
      return;
    }

    this.retryCount.set(currentRetry + 1);
    this.hotelDetailsFacade.clearError();
    this.loadHotelDetails();
  }

  trackBySectionId(_index: number, section: string): string {
    return section;
  }

  private loadHotelDetails(): void {
    const hotelId = this.getHotelIdFromRoute();
    if (!hotelId) {
      this.handleInvalidHotelId();
      return;
    }

    const { detailsParams, roomsParams } = this.buildRequestParams(hotelId);

    this.hotelDetailsFacade.loadHotelDetails(detailsParams);
    this.hotelDetailsFacade.loadHotelRooms(roomsParams);
  }

  private getHotelIdFromRoute(): number | null {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return null;
    }

    const hotelId = parseInt(idParam, 10);
    return isNaN(hotelId) ? null : hotelId;
  }

  private handleInvalidHotelId(): void {
    this.toastService.error({
      messageKey: HOTEL_DETAILS_TRANSLATION_KEYS.ERROR_LOADING_DETAILS,
    });
  }

  private buildRequestParams(hotelId: number): {
    detailsParams: GetHotelDetailsParams;
    roomsParams: GetHotelRoomsParams;
  } {
    const bookingState = this.hotelBookingStateService.getState();
    const searchCriteria = this.hotelSearchFacade.searchCriteria();

    const checkIn = bookingState?.checkInDate
      ?? searchCriteria?.check_in_date
      ?? this.getDefaultCheckInDate();
    const checkOut = bookingState?.checkOutDate
      ?? searchCriteria?.check_out_date
      ?? this.getDefaultCheckOutDate();

    const adults = bookingState?.adults
      ?? searchCriteria?.adults
      ?? DEFAULT_SEARCH_PARAMS.ADULTS;
    const children = bookingState?.children
      ?? searchCriteria?.children
      ?? DEFAULT_SEARCH_PARAMS.CHILDREN;
    const rooms = bookingState?.rooms
      ?? searchCriteria?.rooms
      ?? DEFAULT_SEARCH_PARAMS.ROOMS;

    const detailsParams: GetHotelDetailsParams = {
      hotel_id: hotelId,
      ...this.hotelSearchStore.buildDetailsRequestPayload({
        check_in_date: checkIn,
        check_out_date: checkOut,
        adults,
        children,
        rooms,
      }),
    };

    const roomsParams: GetHotelRoomsParams = {
      hotel_id: hotelId,
      is_available: 1,
      sort_by: DEFAULT_SEARCH_PARAMS.SORT_BY,
      per_page: 10,
      page: 1,
      ...this.hotelSearchStore.buildDetailsRequestPayload({
        check_in_date: checkIn,
        check_out_date: checkOut,
        adults,
        children,
        rooms,
      }),
    };

    return { detailsParams, roomsParams };
  }

  private getDefaultCheckInDate(): string {
    return this.formatDate(new Date());
  }

  private getDefaultCheckOutDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return this.formatDate(tomorrow);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
