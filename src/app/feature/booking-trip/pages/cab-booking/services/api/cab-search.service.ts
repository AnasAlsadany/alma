import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  SearchCabs,
  CabSearchResponse,
  CabLocationsRequest,
  CabLocationsResponse,
  TravelersResponse,
  PaginationMeta,
} from '../models/cab-search.models';
import { toCabsType } from '../shared/cabs-type.enum';
import { CABS_ENDPOINTS } from '../shared/cabs-endpoints.config';
import { mapSearchPolicyFields } from '../../../../utils/travel-policy.util';
import { withTravelersListParams } from '../../../../utils/helpers/booking-corporate-query.util';

@Injectable({
  providedIn: 'root',
})
export class CabSearchService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly API_BASE_URL = environment.API_URL;
  private readonly LOCATIONS_ENDPOINT = `${this.API_BASE_URL}/api/cabs/locations`;
  private readonly TRAVELERS_ENDPOINT = `${this.API_BASE_URL}/api/cabs/travelers`;

  getLocations(request?: CabLocationsRequest): Observable<CabLocationsResponse> {
    let params = new HttpParams();
    if (request?.limit) {
      params = params.set('limit', request.limit.toString());
    }
    return this.http.get<CabLocationsResponse>(this.LOCATIONS_ENDPOINT, { params }).pipe(
      map((response) => this.transformLocationsResponse(response)),
      catchError((error) => this.errorHandler.handleError(error, 'cab-locations')),
    );
  }

  getTravelers(
    corporateId?: number | null,
    bookingFor: string = 'business',
  ): Observable<TravelersResponse> {
    return this.http.get<TravelersResponse>(this.TRAVELERS_ENDPOINT, {
      params: withTravelersListParams(corporateId, bookingFor),
    }).pipe(
      map((response) => this.transformTravelersResponse(response)),
      catchError((error) => this.errorHandler.handleError(error, 'cab-travelers')),
    );
  }

  search(request: SearchCabs): Observable<CabSearchResponse> {
    const serviceType = toCabsType(request.service_type);
    const searchUrl = `${this.API_BASE_URL}/api${CABS_ENDPOINTS[serviceType].search}`;
    const body = this.buildSearchBody(request);
    return this.http.post<CabSearchResponse>(searchUrl, body).pipe(
      map((response) => this.transformCabSearchResponse(response, request)),
      catchError((error) => this.errorHandler.handleError(error, 'cab-search')),
    );
  }

  private buildSearchBody(request: SearchCabs): Record<string, unknown> {
    const body: Record<string, unknown> = {};

    const setIf = (key: string, value: unknown): void => {
      if (value === null || value === undefined || value === '') return;
      body[key] = value;
    };

    setIf('pickup_location_id', request.pickup_location_id);
    setIf('dropoff_location_id', request.dropoff_location_id);
    setIf('pickup_date', request.pickup_date);
    setIf('pickup_time', request.pickup_time);
    setIf('dropoff_date', request.dropoff_date);
    setIf('dropoff_time', request.dropoff_time);
    setIf('traveler_id', request.traveler_id);
    setIf('min_price', request.min_price);
    setIf('max_price', request.max_price);
    setIf('transmission', request.transmission);
    setIf('min_seats', request.min_seats);
    setIf('max_seats', request.max_seats);
    setIf('min_luggage', request.min_luggage);
    setIf('min_year', request.min_year);
    setIf('max_year', request.max_year);
    setIf('min_rating', request.min_rating);

    if (request.is_featured === true) {
      body['is_featured'] = true;
    }
    if (request.provider_ids?.length) {
      body['provider_ids'] = request.provider_ids;
    }

    if (request.fuel_type !== undefined && request.fuel_type !== '') {
      body['fuel_type'] = request.fuel_type;
    }
    if (request.manufacturers?.length) {
      body['manufacturers'] = request.manufacturers;
    }
    if (request.features?.length) {
      body['features'] = request.features;
    }

    return body;
  }

  private transformLocationsResponse(response: any): CabLocationsResponse {
    return {
      data: response.data || response.locations || [],
      total: response.total || response.data?.length || 0,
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
      current_user_role: response.current_user_role ?? response.role,
    };
  }

  private transformCabSearchResponse(response: any, request: SearchCabs): CabSearchResponse {
    const raw = response.data ?? response.vehicles ?? [];
    const list = Array.isArray(raw) ? raw : [];
    const serviceType = request.service_type;
    const vehicles = list.map((v: any) => this.normalizeVehicleDto(v, serviceType));
    const meta = this.normalizeCabSearchMeta(response, list.length);
    return { vehicles, meta };
  }

  /** Maps Laravel-style `pagination` or camelCase `meta` to `PaginationMeta`. */
  private normalizeCabSearchMeta(response: any, pageListLength: number): PaginationMeta {
    const p = response.pagination ?? response.meta;
    if (!p) {
      return {
        currentPage: 1,
        totalPages: 1,
        totalItems: pageListLength,
        itemsPerPage: Math.max(pageListLength, 1) || 10,
        hasNextPage: false,
        hasPreviousPage: false,
      };
    }

    if (p.current_page != null || p.last_page != null) {
      const currentPage = Math.max(1, Number(p.current_page ?? 1));
      const totalPages = Math.max(1, Number(p.last_page ?? p.total_pages ?? 1));
      const itemsPerPage = Math.max(1, Number(p.per_page ?? p.limit ?? 10));
      const totalItems = Number(p.total ?? p.total_items ?? pageListLength);
      return {
        currentPage,
        totalPages,
        totalItems: Number.isFinite(totalItems) ? totalItems : pageListLength,
        itemsPerPage,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      };
    }

    if (p.currentPage != null) {
      const currentPage = Math.max(1, Number(p.currentPage));
      const totalPages = Math.max(1, Number(p.totalPages ?? 1));
      const itemsPerPage = Math.max(1, Number(p.itemsPerPage ?? 10));
      return {
        currentPage,
        totalPages,
        totalItems: Number(p.totalItems ?? pageListLength),
        itemsPerPage,
        hasNextPage: !!p.hasNextPage,
        hasPreviousPage: !!p.hasPreviousPage,
      };
    }

    return {
      currentPage: 1,
      totalPages: 1,
      totalItems: pageListLength,
      itemsPerPage: Math.max(pageListLength, 1) || 10,
      hasNextPage: false,
      hasPreviousPage: false,
    };
  }

  /** Only API `is_recommended` (boolean or 0/1). */
  private readIsRecommendedFlag(v: { is_recommended?: unknown }): boolean {
    const raw = v.is_recommended;
    if (raw === true || raw === 1 || raw === '1') return true;
    return false;
  }

  private normalizeVehicleDto(v: any, requestServiceType?: string): any {
    const cabsServiceType = toCabsType(requestServiceType);
    const perDayRaw = v.pricing?.rental?.per_day;
    const priceFromRental =
      perDayRaw !== undefined && perDayRaw !== null && String(perDayRaw).trim() !== ''
        ? Number(perDayRaw)
        : NaN;
    const price = Number.isFinite(priceFromRental)
      ? priceFromRental
      : Number(
          v.price_from ??
            v.price ??
            v.min_price ??
            v.start_price ??
            v.amount ??
            v.rate ??
            0,
        );

    const providerRaw = v.provider;
    const providerName =
      typeof providerRaw === 'object' && providerRaw !== null && 'name' in providerRaw
        ? String((providerRaw as { name?: string }).name ?? '')
        : typeof providerRaw === 'string'
          ? providerRaw
          : v.provider_name ?? '';

    const isRecommended = this.readIsRecommendedFlag(v);
    const policyFields = mapSearchPolicyFields(v);

    return {
      id: v.id,
      type: v.vehicle_type ?? v.category ?? '',
      cabsServiceType,
      model: v.model ?? v.name ?? v.vehicle_name ?? '',
      vehicleName: v.vehicle_name ?? undefined,
      pricing: v.pricing ?? undefined,
      rating: Number(v.rating ?? v.guest_rating ?? v.user_rating ?? 0),
      vehicle_image:
        typeof v.vehicle_image === 'string' && v.vehicle_image.trim() !== ''
          ? v.vehicle_image.trim()
          : undefined,
      vehicleImage:
        typeof v.vehicle_image === 'string' && v.vehicle_image.trim() !== ''
          ? v.vehicle_image.trim()
          : undefined,
      image:
        v.vehicle_image ?? v.image ?? v.thumbnail ?? v.images?.[0] ?? '',
      price,
      refundable: !!(v.is_refundable ?? v.refundable),
      seats: Number(
        v.total_seats ?? v.seats ?? v.passenger_capacity ?? v.max_passengers ?? 0,
      ),
      bags: Number(
        v.luggage_capacity ?? v.bags ?? v.max_luggage ?? 0,
      ),
      fuelType: v.fuel_type ?? v.fuelType ?? '',
      cancellationPolicy: String(v.cancellation_policy ?? v.cancellationPolicy ?? ''),
      hasCorporateFare: !!(v.has_corporate_fare ?? v.hasCorporateFare),
      corporateFareMessage: v.corporate_fare_message ?? v.corporateFareMessage,
      is_recommended: isRecommended,
      /** Kept in sync with `is_recommended` for older UI code. */
      recommended: isRecommended,
      currency: v.pricing?.currency ?? v.currency,
      provider: providerName || undefined,
      transmission: v.transmission,
      manufacturer: v.make ?? v.manufacturer ?? v.brand,
      policy: v.policy ?? undefined,
      is_in_policy: policyFields.is_in_policy,
      isInPolicy: policyFields.isInPolicy,
      requires_approval: policyFields.requires_approval,
    };
  }
}
