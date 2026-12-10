import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { withTravelersListParams } from '../../../../utils/helpers/booking-corporate-query.util';
import {
  SearchHotels,
  HotelSearchResponse,
  PopularLocationsRequest,
  PopularLocationsResponse,
  TravelersResponse
} from '../models/hotel-search.models';
import { mapSearchPolicyFields } from '../../../../utils/travel-policy.util';

@Injectable({
  providedIn: 'root'
})
export class HotelSearchService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly API_BASE_URL = environment.API_URL;
  private readonly LOCATIONS_ENDPOINT = `${this.API_BASE_URL}/api/hotels/locations/popular`;
  private readonly TRAVELERS_ENDPOINT = `${this.API_BASE_URL}/api/hotels/travelers`;
  private readonly HOTEL_SEARCH_ENDPOINT = `${this.API_BASE_URL}/api/hotels/search`;

  getPopularLocations(request?: PopularLocationsRequest): Observable<PopularLocationsResponse> {
    let params = new HttpParams();
    if (request?.limit) {
      params = params.set('limit', request.limit.toString());
    }
    return this.http.get<PopularLocationsResponse>(this.LOCATIONS_ENDPOINT, { params })
      .pipe(
        map(response => this.transformLocationsResponse(response)),
        catchError(error => this.errorHandler.handleError(error, 'locations'))
      );
  }

  getTravelers(
    corporateId?: number | null,
    bookingFor: string = 'business',
  ): Observable<TravelersResponse> {
    return this.http.get<TravelersResponse>(this.TRAVELERS_ENDPOINT, {
      params: withTravelersListParams(corporateId, bookingFor),
    })
      .pipe(
        map(response => this.transformTravelersResponse(response)),
        catchError(error => this.errorHandler.handleError(error, 'travelers'))
      );
  }

  search(request: SearchHotels): Observable<HotelSearchResponse> {
    const params = this.buildSearchParams(request);

    return this.http.get<HotelSearchResponse>(this.HOTEL_SEARCH_ENDPOINT, { params })
      .pipe(
        map(response => this.transformHotelSearchResponse(response)),
        catchError(error => this.errorHandler.handleError(error, 'search'))
      );
  }

  private buildSearchParams(request: SearchHotels): HttpParams {
    let params = new HttpParams();

    Object.entries(request).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (value instanceof Date) {
          params = params.set(key, this.toYYYYMMDD(value));
          return;
        }

        if (Array.isArray(value)) {
          // Backend expects arrays for multi-select filters (e.g. amenities, star_ratings).
          value
            .filter(v => v !== null && v !== undefined && String(v).trim() !== '')
            .forEach(v => {
              params = params.append(`${key}[]`, String(v));
            });
          return;
        }

        params = params.set(key, String(value));
      }
    });

    return params;
  }

  private toYYYYMMDD(val: Date | string | null | undefined): string {
    if (val == null) return '';
    const d = val instanceof Date ? val : new Date(val);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private transformLocationsResponse(response: any): PopularLocationsResponse {
    return {
      data: response.data || response.locations || [],
      total: response.total || response.data?.length || 0
    };
  }

  private transformTravelersResponse(response: any): TravelersResponse {
    const raw = response.data;
    let list: any[];
    if (Array.isArray(raw)) {
      list = raw;
    } else if (raw && (raw.self || raw.family_members)) {
      // Staff API shape: show booker (`self`) only, not family members.
      list = raw.self ? [raw.self] : [];
    } else {
      list = raw?.travelers ?? response.travelers ?? [];
    }
    return {
      data: list,
      total: response.total ?? list.length,
      current_user_role: response.current_user_role ?? response.role
    };
  }

  private transformHotelSearchResponse(response: any): HotelSearchResponse {
    const raw = response.data ?? response.hotels ?? [];
    const list = Array.isArray(raw) ? raw : [];
    const data = list.map((h: any) => this.normalizeHotelDto(h));
    const meta = response.meta ?? response.pagination ?? {
      currentPage: response.current_page ?? response.page ?? 1,
      totalPages: response.total_pages ?? response.pages ?? 1,
      totalItems: response.total ?? response.total_items ?? list.length,
      itemsPerPage: response.per_page ?? response.limit ?? 10,
      hasNextPage: response.has_next_page ?? response.hasNext ?? false,
      hasPreviousPage: response.has_previous_page ?? response.hasPrev ?? false
    };
    return { hotels: data, meta, filters: response.filters };
  }

  private normalizeHotelDto(h: any): any {
    const priceRangeSource = h.rooms_summary?.price_range ?? h.price_range ?? h.priceRange;
    const price_range = priceRangeSource ? {
      min: priceRangeSource.min ?? priceRangeSource.from ?? priceRangeSource.start,
      max: priceRangeSource.max ?? priceRangeSource.to ?? priceRangeSource.end,
      currency: priceRangeSource.currency
    } : undefined;

    const price = h.price_from ?? h.price ?? h.min_price ?? h.start_price ?? h.amount ?? h.rate ?? h.lowest_price ?? price_range?.min ?? 0;

    const loc = h.location;
    const locationStr = typeof loc === 'string'
      ? loc
      : (loc?.city ? `${loc.city}${loc.country ? ', ' + loc.country : ''}` : loc?.country ?? '');

    const parseCoordinate = (value: any): number | undefined => {
      if (value == null || value === '') return undefined;
      const num = typeof value === 'string' ? parseFloat(value) : Number(value);
      return isNaN(num) ? undefined : num;
    };

    const latitude = parseCoordinate(
      h.latitude ?? h.lat ?? h.coordinates?.latitude ?? h.coordinates?.lat ??
      h.location?.latitude ?? h.location?.lat ?? h.address?.latitude ?? h.address?.lat ??
      h.geo?.latitude ?? h.geo?.lat ?? h.geolocation?.latitude ?? h.geolocation?.lat
    );

    const longitude = parseCoordinate(
      h.longitude ?? h.lng ?? h.coordinates?.longitude ?? h.coordinates?.lng ??
      h.location?.longitude ?? h.location?.lng ?? h.address?.longitude ?? h.address?.lng ??
      h.geo?.longitude ?? h.geo?.lng ?? h.geolocation?.longitude ?? h.geolocation?.lng
    );

    const policyFields = mapSearchPolicyFields(h);

    return {
      id: h.id,
      name: h.name ?? '',
      location: locationStr,
      image: h.image ?? h.thumbnail ?? h.images?.[0] ?? '',
      tags: h.tags ?? [],
      features: h.features ?? [],
      amenities: h.amenities ?? [],
      price,
      price_range,
      starRating: String(h.star_rating ?? h.starRating ?? ''),
      userRating: String(h.guest_rating ?? h.user_rating ?? h.userRating ?? ''),
      refandable: !!(h.is_refundable ?? h.refandable),
      currency: h.currency,
      latitude,
      longitude,
      policy: h.policy ?? undefined,
      is_in_policy: policyFields.is_in_policy,
      isInPolicy: policyFields.isInPolicy,
      requires_approval: policyFields.requires_approval,
    };
  }
}
