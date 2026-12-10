import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { map, catchError, shareReplay, finalize, tap } from 'rxjs';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  HotelDetailsApiResponse,
  HotelDetailsDto,
  HotelDetails,
  GetHotelDetailsParams,
  SimilarHotelDto,
  ReviewStatsDto,
  GetHotelRoomsParams,
  HotelRoomsApiResponse,
  HotelRoomDto,
  HotelRoom,
  ReviewItemDto,
  ReviewItem,
  RoomDetailsApiResponse,
  RoomDetailsDto,
  RoomDetails,
  RoomDetailsFullResponse,
  RoomDetailsPricing,
  RoomPackage,
  GetRoomDetailsParams,
  HotelDetailsRequestBody,
  BillingEntityDto,
  BillingEntityDetails,
} from '../models/hotel-details.models';
import {
  HotelTravelersDetailsRequest,
  TravelerResponse,
} from '../models/hotel-travelers-details.model';

export interface HotelDetailsFullResponse {
  hotel: HotelDetails;
  similarHotels: SimilarHotelDto[];
  reviewStats: ReviewStatsDto | null;
}

@Injectable({
  providedIn: 'root',
})
export class HotelDetailsService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);

  private readonly API_BASE_URL = environment.API_URL;
  private readonly MAX_FEATURES_DISPLAY = 5;
  private readonly CACHE_SIZE = 50;

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private hotelCache = new Map<string, Observable<HotelDetailsFullResponse>>();
  private roomsCache = new Map<string, Observable<HotelRoom[]>>();

  /**
   * Get hotel details with caching
   */
  getHotelDetails(params: GetHotelDetailsParams): Observable<HotelDetailsFullResponse> {
    const validationError = this.validateHotelParams(params);
    if (validationError) {
      return throwError(() => validationError);
    }

    const cacheKey = this.generateHotelCacheKey(params);
    const cachedResult = this.hotelCache.get(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }

    const url = `${this.API_BASE_URL}/api/hotels/${params.hotel_id}/details`;
    const body = this.buildDetailsBody(params);

    const request$ = this.http.post<HotelDetailsApiResponse>(url, body).pipe(
      map((response) => ({
        hotel: this.transformToHotelDetails(response.data.hotel),
        similarHotels: response.data.similar_hotels || [],
        reviewStats: response.data.review_stats || null,
      })),

      tap(() => this.loadingSubject.next(true)),
      finalize(() => this.loadingSubject.next(false)),

      catchError((error) => {
        return this.errorHandler.handleError(error, 'hotel-details');
      }),

      shareReplay(1)
    );

    this.hotelCache.set(cacheKey, request$);
    this.maintainCacheSize();

    return request$;
  }

  /**
   * Get hotel rooms with caching
   */
  getHotelRooms(params: GetHotelRoomsParams): Observable<HotelRoom[]> {
    const cacheKey = this.generateRoomsCacheKey(params);
    const cachedResult = this.roomsCache.get(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }

    const url = `${this.API_BASE_URL}/api/hotels/${params.hotel_id}/rooms/details`;
    const body = this.buildRoomsBody(params);

    const request$ = this.http.post<HotelRoomsApiResponse>(url, body).pipe(
      map((response) =>
        this.extractRoomsFromResponse(response).map((room) => this.transformToHotelRoom(room)),
      ),

      catchError((error) => {
        return this.errorHandler.handleError(error, 'hotel-rooms');
      }),
      shareReplay(1)
    );

    this.roomsCache.set(cacheKey, request$);
    return request$;
  }

  /**
   * Clear all caches
   */
  clearCache(): void {
    this.hotelCache.clear();
    this.roomsCache.clear();
  }

  /**
   * Clear specific hotel from cache
   */
  clearHotelCache(hotelId: string): void {
    const keysToDelete: string[] = [];
    this.hotelCache.forEach((_, key) => {
      if (key.includes(hotelId)) {
        keysToDelete.push(key);
      }
    });
    keysToDelete.forEach((key) => this.hotelCache.delete(key));
  }

  /**
   * Validate hotel details parameters
   */
  private validateHotelParams(params: GetHotelDetailsParams): Error | null {
    if (!params.hotel_id) {
      return new Error('Hotel ID is required');
    }

    if (!params.check_in_date || !params.check_out_date) {
      return new Error('Check-in and check-out dates are required');
    }

    if (!this.isValidDateRange(params.check_in_date, params.check_out_date)) {
      return new Error('Check-out date must be after check-in date');
    }

    if (params.adults != null && params.adults < 1) {
      return new Error('At least one adult is required');
    }

    return null;
  }

  /**
   * Validate date range
   */
  private isValidDateRange(checkIn: string, checkOut: string): boolean {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    return checkInDate < checkOutDate && !isNaN(checkInDate.getTime()) && !isNaN(checkOutDate.getTime());
  }

  /**
   * Generate cache key for hotel details
   */
  private generateHotelCacheKey(params: GetHotelDetailsParams): string {
    const body = this.buildDetailsBody(params);
    return `hotel_${params.hotel_id}_${JSON.stringify(body)}`;
  }

  /**
   * Generate cache key for rooms
   */
  private generateRoomsCacheKey(params: GetHotelRoomsParams): string {
    const body = this.buildRoomsBody(params);
    return `rooms_${params.hotel_id}_${JSON.stringify(body)}`;
  }

  /**
   * Maintain cache size (LRU-like behavior)
   */
  private maintainCacheSize(): void {
    if (this.hotelCache.size > this.CACHE_SIZE) {
      const keys = Array.from(this.hotelCache.keys());
      const firstKey = keys[0];
      if (firstKey) {
        this.hotelCache.delete(firstKey);
      }
    }
  }

  /**
   * Build POST body for hotel / room details (same shape as hotel search).
   */
  private buildDetailsBody(
    params: HotelDetailsRequestBody,
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {
      check_in_date: params.check_in_date,
      check_out_date: params.check_out_date,
    };

    if (params.adults != null) {
      body['adults'] = params.adults;
    }
    if (params.children != null) {
      body['children'] = params.children;
    }
    if (params.rooms != null) {
      body['rooms'] = params.rooms;
    }
    if (params.booking_for) {
      body['booking_for'] = params.booking_for;
    }
    if (params.travelers?.length) {
      body['travelers'] = params.travelers;
    }
    if (params.traveler_id != null) {
      body['traveler_id'] = params.traveler_id;
    }
    if (params.location_id != null) {
      body['location_id'] = params.location_id;
    }

    return body;
  }

  private buildRoomsBody(params: GetHotelRoomsParams): Record<string, unknown> {
    const body = this.buildDetailsBody(params);

    if (params.per_page != null) {
      body['per_page'] = params.per_page;
    }
    if (params.page != null) {
      body['page'] = params.page;
    }
    if (params.sort_by) {
      body['sort_by'] = params.sort_by;
    }
    if (params.is_available != null) {
      body['is_available'] = params.is_available;
    }

    return body;
  }

  private extractRoomsFromResponse(response: HotelRoomsApiResponse): HotelRoomDto[] {
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray((data as { data?: HotelRoomDto[] }).data)) {
      return (data as { data: HotelRoomDto[] }).data;
    }
    return [];
  }

  /**
   * Transform DTO to HotelDetails model
   */
  private transformToHotelDetails(dto: HotelDetailsDto): HotelDetails {
    return {
      id: dto.id,
      name: dto.name,
      code: dto.code,
      hotelType: dto.hotel_type,
      description: dto.description,
      overview: dto.overview,
      location: this.transformLocation(dto.location),
      provider: this.transformProvider(dto.provider),
      starRating: dto.star_rating,
      guestRating: dto.guest_rating,
      totalReviews: dto.total_reviews,
      thumbnail: dto.thumbnail,
      images: dto.images,
      amenities: dto.amenities,
      foodDining: dto.food_dining,
      facilities: dto.facilities,
      checkInTime: dto.check_in_time,
      checkOutTime: dto.check_out_time,
      isRefundable: dto.is_refundable,
      isInPolicy: this.resolveIsInPolicy(dto),
      policy: dto.policy ?? null,
      outOfPolicyReason: dto.out_of_policy_reason ?? null,
      insurancePlan: this.transformInsurancePlan(dto.insurance_plan),
      cancellationPolicy: this.transformCancellationPolicy(dto.cancellation_policy),
      importantInfo: dto.important_info,
      houseRules: dto.house_rules,
      priceFrom: dto.price_from,
      currency: dto.currency,
      isAvailable: dto.is_available,
      isFeatured: dto.is_featured,
      contact: this.transformContact(dto.contact),
      roomsSummary: this.transformRoomsSummary(dto.rooms_summary),
      reviews: dto.reviews ? this.transformReviews(dto.reviews) : undefined,
    };
  }

  private transformReviews(reviews: ReviewItemDto[]): ReviewItem[] {
    return reviews.map((review) => ({
      user: review.user || review.user_name || 'Anonymous',
      userImg: review.userImg || review.user_img || 'assets/FakeImage/image copy.png',
      rating: review.rating,
      date: review.date || this.formatReviewDate(review.created_at),
      comment: review.comment,
    }));
  }

  private formatReviewDate(dateString?: string): string {
    if (!dateString) return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  private transformLocation(location: any) {
    return {
      id: location.id,
      name: location.name,
      city: location.city,
      country: location.country,
      address: location.address,
      latitude: parseFloat(location.latitude) || 0,
      longitude: parseFloat(location.longitude) || 0,
      distanceToCenter: parseFloat(location.distance_to_center) || 0,
      displayAddress: `${location.address}, ${location.city}, ${location.country}`,
    };
  }

  private transformProvider(provider: any) {
    return {
      id: provider.id,
      name: provider.name,
      code: provider.code,
    };
  }

  private transformInsurancePlan(plan: any) {
    if (!plan) {
      return {
        planName: '',
        providerName: '',
        description: '',
        coverageItems: [],
        isMandatory: false,
        calculationType: 'percentage',
        rate: 0,
        rateDisplay: '',
        coverageLimits: {
          medical: 0,
          tripCancellation: 0,
          baggageLoss: 0,
        },
        termsAndConditions: [],
        exclusions: [],
      };
    }
    return {
      planName: plan.plan_name || '',
      providerName: plan.provider_name || '',
      description: plan.description || '',
      coverageItems: plan.coverage_items || [],
      isMandatory: plan.is_mandatory || false,
      calculationType: plan.calculation_type || 'percentage',
      rate: plan.rate || 0,
      rateDisplay: plan.rate_display || '',
      coverageLimits: {
        medical: plan.coverage_limits?.medical || 0,
        tripCancellation: plan.coverage_limits?.trip_cancellation || 0,
        baggageLoss: plan.coverage_limits?.baggage_loss || 0,
      },
      termsAndConditions: plan.terms_and_conditions || [],
      exclusions: plan.exclusions || [],
    };
  }

  private transformCancellationPolicy(policy: any) {
    if (!policy) {
      return {
        policyName: '',
        summary: '',
        description: '',
        isRefundable: false,
        noShowPenalty: {
          percentage: 100,
          notes: '',
        },
        cancellationRules: [],
        modificationPolicy: {
          allowsModifications: false,
          modificationFeePercentage: 0,
          modificationFeeFixed: 0,
          freeModificationsCount: 0,
          notes: '',
          feeDisplay: '',
        },
        refundInfo: {
          processingDays: 0,
          method: null,
        },
        specialConditions: [],
        termsAndConditions: [],
      };
    }
    return {
      policyName: policy.policy_name || '',
      summary: policy.summary || '',
      description: policy.description || '',
      isRefundable: policy.is_refundable || false,
      noShowPenalty: {
        percentage: policy.no_show_penalty?.percentage ?? 100,
        notes: policy.no_show_penalty?.notes || '',
      },
      cancellationRules: (policy.cancellation_rules || []).map((rule: any) => ({
        hoursBefore: rule.hours_before || 0,
        refundPercentage: rule.refund_percentage || 0,
      })),
      modificationPolicy: {
        allowsModifications: policy.modification_policy?.allows_modifications || false,
        modificationFeePercentage: policy.modification_policy?.modification_fee_percentage || 0,
        modificationFeeFixed: policy.modification_policy?.modification_fee_fixed || 0,
        freeModificationsCount: policy.modification_policy?.free_modifications_count || 0,
        notes: policy.modification_policy?.notes || '',
        feeDisplay: policy.modification_policy?.fee_display || '',
      },
      refundInfo: {
        processingDays: policy.refund_info?.processing_days || 0,
        method: policy.refund_info?.method || null,
      },
      specialConditions: policy.special_conditions || [],
      termsAndConditions: policy.terms_and_conditions || [],
    };
  }

  private transformContact(contact: any) {
    return {
      phone: contact.phone,
      email: contact.email,
      website: contact.website,
    };
  }

  private transformRoomsSummary(summary: any) {
    return {
      totalRooms: summary.total_rooms,
      availableRooms: summary.available_rooms,
      roomTypes: summary.room_types,
      priceRange: {
        min: summary.price_range.min,
        max: summary.price_range.max,
        currency: summary.price_range.currency,
      },
    };
  }

  /**
   * Transform room DTO to HotelRoom model
   */
  private transformToHotelRoom(dto: HotelRoomDto): HotelRoom {
    const roomInPolicy = this.resolvePackageInPolicy(dto, null);
    const options = dto.packages.map((pkg) => ({
      name: pkg.name,
      refundable: dto.is_refundable,
      inclusions: pkg.includes.filter((inc) => inc !== 'Room accommodation'),
      price: pkg.total_per_night,
      currency: pkg.currency,
      taxIncluded: true,
      packageType: pkg.package_type,
      isInPolicy: this.resolvePackageInPolicy(pkg, roomInPolicy),
    }));

    const features = dto.amenities
      .slice(0, this.MAX_FEATURES_DISPLAY)
      .map((a) => this.formatAmenity(a));

    return {
      id: dto.id,
      name: dto.name,
      image: dto.main_image || dto.images[0] || '',
      features,
      options,
      description: dto.description,
      bedType: this.formatBedType(dto.bed_type),
      roomSize: `${dto.room_size} sqm`,
      maxAdults: dto.max_adults,
      maxChildren: dto.max_children,
      isRefundable: dto.is_refundable,
      cancellationPolicy: dto.cancellation_policy,
      isInPolicy: roomInPolicy,
    };
  }

  /**
   * Format amenity name
   */
  private formatAmenity(amenity: string): string {
    return amenity
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Format bed type
   */
  private formatBedType(bedType: string): string {
    const bedTypes: Record<string, string> = {
      double: 'Double Bed',
      twin: 'Twin Beds',
      queen: 'Queen Bed',
      king: 'King Bed',
      single: 'Single Bed',
    };
    return bedTypes[bedType] || bedType.charAt(0).toUpperCase() + bedType.slice(1);
  }

  /**
   * Get room details by hotel ID and room ID
   * @param params - Parameters containing hotel_id and room_id
   * @returns Observable<RoomDetailsFullResponse>
   */
  getRoomDetails(params: GetRoomDetailsParams): Observable<RoomDetailsFullResponse> {
    const validationError = this.validateRoomDetailsParams(params);
    if (validationError) {
      return throwError(() => validationError);
    }

    const url = `${this.API_BASE_URL}/api/hotels/${params.hotel_id}/rooms/${params.room_id}/details`;
    const body = this.buildDetailsBody(params);

    return this.http.post<RoomDetailsApiResponse>(url, body).pipe(
      map((response) => {
        const roomInPolicy = this.resolveIsInPolicy(response.data.room);
        return {
          room: this.transformToRoomDetails(response.data.room),
          pricing: this.transformToRoomDetailsPricing(response.data.pricing, roomInPolicy),
          billingEntity: response.data.billing_entity
            ? this.transformToBillingEntity(response.data.billing_entity)
            : undefined,
        };
      }),
      catchError((error) => {
        return this.errorHandler.handleError(error, 'room-details');
      }),
      shareReplay(1)
    );
  }

  /**
   * Get travelers details by IDs (POST /api/hotels/travelers/details).
   * Response: { success, message, data: { travelers: [...] } } with identity_* fields.
   */
  getTravelerDetails(
    request: HotelTravelersDetailsRequest,
  ): Observable<TravelerResponse> {
    const url = `${this.API_BASE_URL}/api/hotels/travelers/details`;
    return this.http
      .post<TravelerResponse>(url, request)
      .pipe(
        catchError((error) => {
          return this.errorHandler.handleError(
            error,
            'hotel-travelers-details',
          );
        }),
      );
  }

  /**
   * Hold a booking
   */
  holdBooking(body: any): Observable<any> {
    const url = `${this.API_BASE_URL}/api/hotels/bookings`;
    return this.http.post(url, body).pipe(
      catchError((error) => {
        return this.errorHandler.handleError(error, 'hold-booking');
      })
    );
  }

  /**
   * Validate room details parameters
   */
  private validateRoomDetailsParams(params: GetRoomDetailsParams): Error | null {
    if (!params.hotel_id || params.hotel_id <= 0) {
      return new Error('Valid hotel ID is required');
    }

    if (!params.room_id || params.room_id <= 0) {
      return new Error('Valid room ID is required');
    }

    return null;
  }

  /**
   * POST details API: read `policy.is_in_policy` (legacy top-level fallback).
   */
  private resolveIsInPolicy(dto: {
    policy?: { is_in_policy?: boolean } | null;
    is_in_policy?: boolean;
  }): boolean | null {
    if (dto.policy && typeof dto.policy.is_in_policy === 'boolean') {
      return dto.policy.is_in_policy;
    }
    if (typeof dto.is_in_policy === 'boolean') {
      return dto.is_in_policy;
    }
    return null;
  }

  /** Package policy when set; otherwise inherit room-level policy (same as room card options). */
  private resolvePackageInPolicy(
    pkg: { policy?: { is_in_policy?: boolean } | null; is_in_policy?: boolean },
    roomPolicyFallback: boolean | null,
  ): boolean {
    const fromPackage = this.resolveIsInPolicy(pkg);
    if (fromPackage !== null) {
      return fromPackage;
    }
    if (typeof roomPolicyFallback === 'boolean') {
      return roomPolicyFallback;
    }
    return false;
  }

  /**
   * Transform DTO to RoomDetails model
   */
  private transformToRoomDetails(dto: RoomDetailsDto): RoomDetails {
    return {
      id: dto.id,
      hotelId: dto.hotel_id,
      name: dto.name,
      roomType: dto.room_type,
      description: dto.description,
      bedType: this.formatBedType(dto.bed_type),
      maxAdults: dto.max_adults,
      maxChildren: dto.max_children,
      maxOccupancy: dto.max_occupancy,
      roomSize: dto.room_size,
      roomView: dto.room_view,
      bathroom: {
        type: dto.bathroom.type,
        amenities: dto.bathroom.amenities,
      },
      images: dto.images,
      mainImage: dto.main_image,
      amenities: dto.amenities,
      amenitiesCategorized: {
        basicFacilities: dto.amenities_categorized.basic_facilities,
        generalServices: dto.amenities_categorized.general_services,
        foodAndDrinks: dto.amenities_categorized.food_and_drinks,
      },
      transferServices: dto.transfer_services,
      packages: dto.packages.map((pkg) =>
        this.transformToRoomPackage(pkg, this.resolveIsInPolicy(dto)),
      ),
      lowestPrice: dto.lowest_price,
      currency: dto.currency,
      isRefundable: dto.is_refundable,
      isInPolicy: this.resolveIsInPolicy(dto),
      policy: dto.policy ?? null,
      outOfPolicyReason: dto.out_of_policy_reason ?? null,
      cancellationPolicy: dto.cancellation_policy,
      totalRooms: dto.total_rooms,
      isAvailable: dto.is_available,
      isRecommended: dto.is_recommended,
      hotel: {
        id: dto.hotel.id,
        name: dto.hotel.name,
        starRating: dto.hotel.star_rating,
      },
    };
  }

  /**
   * Transform package DTO to RoomPackage model
   */
  private transformToRoomPackage(dto: any, roomPolicyFallback: boolean | null = null): RoomPackage {
    return {
      packageType: dto.package_type,
      name: dto.name,
      description: dto.description,
      basePricePerNight: dto.base_price_per_night,
      includes: dto.includes,
      currency: dto.currency,
      fees: {
        taxesAndFees: dto.fees.taxes_and_fees,
        platformFee: dto.fees.platform_fee,
        insurance: dto.fees.insurance,
        totalFees: dto.fees.total_fees,
      },
      totalPerNight: dto.total_per_night,
      pricingNote: dto.pricing_note,
      isInPolicy: this.resolvePackageInPolicy(dto, roomPolicyFallback),
      policy: dto.policy ?? null,
      totalPricing: dto.total_pricing
        ? {
            nights: dto.total_pricing.nights,
            quantity: dto.total_pricing.quantity,
            totalBasePrice: dto.total_pricing.total_base_price,
            totalFees: dto.total_pricing.total_fees,
            grandTotal: dto.total_pricing.grand_total,
            currency: dto.total_pricing.currency,
          }
        : undefined,
    };
  }

  /**
   * Transform pricing DTO to RoomDetailsPricing model
   */
  private transformToRoomDetailsPricing(
    dto: any,
    roomPolicyFallback: boolean | null = null,
  ): RoomDetailsPricing {
    return {
      packages: dto.packages.map((pkg: any) =>
        this.transformToRoomPackage(pkg, roomPolicyFallback),
      ),
      lowestPrice: parseFloat(dto.lowest_price) || 0,
      nights: dto.nights,
      quantity: dto.quantity,
      currency: dto.currency,
    };
  }

  private transformToBillingEntity(dto: BillingEntityDto): BillingEntityDetails {
    return {
      costCenter: dto.cost_center
        ? {
            id: dto.cost_center.id,
            code: dto.cost_center.code,
            name: dto.cost_center.name,
            budget: dto.cost_center.budget,
            amount: dto.cost_center.amount,
          }
        : undefined,
      invoiceProfile: dto.invoice_profile
        ? {
            id: dto.invoice_profile.id,
            displayName: dto.invoice_profile.display_name,
            billingEntityName: dto.invoice_profile.billing_entity_name,
            billingEntityCode: dto.invoice_profile.billing_entity_code,
            billingAddress: dto.invoice_profile.billing_address,
            currency: dto.invoice_profile.currency,
            commercialRegistryNumber: dto.invoice_profile.commercial_registry_number,
            vatNumber: dto.invoice_profile.vat_number,
            taxDescription: dto.invoice_profile.tax_description,
            addressSummary: dto.invoice_profile.address_summary,
            logoUrl: dto.invoice_profile.logo_url,
            contactWorkEmail: dto.invoice_profile.contact_work_email,
          }
        : undefined,
    };
  }
}
