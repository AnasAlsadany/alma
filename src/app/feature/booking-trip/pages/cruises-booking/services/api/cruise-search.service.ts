import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  CruiseLocation,
  CruiseLocationsRequest,
  CruiseLocationsResponse,
  CruiseTraveler,
  CruiseTravelersResponse,
  CruiseTravelerDetailsRequest,
  CruiseTravelerDetailsResponse,
  SearchCruisesParams,
  CruiseSearchResponse,
  PaginationMeta,
} from '../models/cruise-search.models';
import { Cruise } from '../../shared/models/cruise.model';
import { mapSearchPolicyFields } from '../../../../utils/travel-policy.util';
import { withTravelersListParams } from '../../../../utils/helpers/booking-corporate-query.util';

@Injectable({
  providedIn: 'root',
})
export class CruiseSearchService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly API_BASE_URL = environment.API_URL;

  private readonly LOCATIONS_ENDPOINT = `${this.API_BASE_URL}/api/cruise/locations`;
  private readonly TRAVELERS_ENDPOINT = `${this.API_BASE_URL}/api/cruise/travelers`;
  private readonly TRAVELER_DETAILS_ENDPOINT = `${this.API_BASE_URL}/api/cruise/travelers/details`;
  private readonly SEARCH_ENDPOINT = `${this.API_BASE_URL}/api/cruise/search`;

  getLocations(request: CruiseLocationsRequest = {}): Observable<CruiseLocationsResponse> {
    let params = new HttpParams();
    if (request.limit != null && request.limit > 0) {
      params = params.set('per_page', request.limit.toString());
    }
    if (request.page != null && request.page > 0) {
      params = params.set('page', request.page.toString());
    }
    return this.http
      .get<CruiseLocationsResponse>(this.LOCATIONS_ENDPOINT, { params })
      .pipe(
        map((response) => this.transformLocationsResponse(response)),
        catchError((error) => this.errorHandler.handleError(error, 'cruise-locations')),
      );
  }

  getTravelers(
    corporateId?: number | null,
    bookingFor: string = 'business',
  ): Observable<CruiseTravelersResponse> {
    return this.http.get<CruiseTravelersResponse>(this.TRAVELERS_ENDPOINT, {
      params: withTravelersListParams(corporateId, bookingFor),
    }).pipe(
      map((response) => this.transformTravelersResponse(response)),
      catchError((error) => this.errorHandler.handleError(error, 'cruise-travelers')),
    );
  }

  search(request: SearchCruisesParams): Observable<CruiseSearchResponse> {
    const params = this.buildSearchParams(request);
    return this.http.get<unknown>(this.SEARCH_ENDPOINT, { params }).pipe(
      map((response) => this.transformCruiseSearchResponse(response)),
      catchError((error) => this.errorHandler.handleError(error, 'cruise-search')),
    );
  }

  getTravelerDetails(
    request: CruiseTravelerDetailsRequest,
  ): Observable<CruiseTravelerDetailsResponse> {
    return this.http
      .post<CruiseTravelerDetailsResponse>(this.TRAVELER_DETAILS_ENDPOINT, request)
      .pipe(
        catchError((error) =>
          this.errorHandler.handleError(error, 'cruise-traveler-details'),
        ),
      );
  }

  private transformLocationsResponse(response: any): CruiseLocationsResponse {
    const payload = response.data ?? {};
    const raw =
      payload.items ??
      (Array.isArray(payload) ? payload : null) ??
      response.locations ??
      [];
    const list: CruiseLocation[] = (Array.isArray(raw) ? raw : []).map((item: any) =>
      this.normalizeLocation(item),
    );
    return {
      data: list,
      total: payload.total ?? response.total ?? list.length,
      currentPage: payload.current_page,
      lastPage: payload.last_page,
      hasNextPage: !!payload.next_page_url,
    };
  }

  private normalizeLocation(item: any): CruiseLocation {
    return {
      id: item.id,
      name: item.name ?? '',
      country: item.country ?? '',
      city: item.city ?? '',
      region: item.region,
      code: item.code,
      latitude: item.latitude,
      longitude: item.longitude,
      is_departure_port: !!item.is_departure_port,
      is_destination_port: !!item.is_destination_port,
      displayName:
        item.display_name ??
        item.displayName ??
        (item.city ? `${item.city}, ${item.country}` : item.name ?? ''),
    };
  }

  private buildSearchParams(request: SearchCruisesParams): HttpParams {
    let params = new HttpParams();

    const setScalar = (key: string, value: unknown): void => {
      if (value === null || value === undefined || value === '') return;
      params = params.set(key, String(value));
    };

    setScalar('from_location_id', request.from_location_id);
    setScalar('to_location_id', request.to_location_id);
    setScalar('departure_date', request.departure_date);
    setScalar('return_date', request.return_date);
    setScalar('duration_nights', request.duration_nights);
    setScalar('traveler_id', request.traveler_id);
    setScalar('sort_by', request.sort_by);
    if (
      request.min_price != null &&
      request.max_price != null &&
      request.max_price > request.min_price &&
      request.max_price > 0
    ) {
      setScalar('min_price', request.min_price);
      setScalar('max_price', request.max_price);
    }
    if (request.page != null && Number(request.page) > 0) {
      params = params.set('page', String(request.page));
    }
    if (request.per_page != null && Number(request.per_page) > 0) {
      params = params.set('per_page', String(request.per_page));
    }

    const appendArray = (key: string, values?: (string | number)[]): void => {
      (values ?? [])
        .filter((v) => v !== null && v !== undefined && String(v).trim() !== '')
        .forEach((v) => {
          params = params.append(`${key}[]`, String(v));
        });
    };

    appendArray('traveler_ids', request.traveler_ids);
    appendArray('source_ids', request.source_ids);
    appendArray('cruise_line_ids', request.cruise_line_ids);
    appendArray('durations', request.durations);

    return params;
  }

  private transformCruiseSearchResponse(response: any): CruiseSearchResponse {
    const payload = response?.data ?? response;
    const raw =
      payload?.items ??
      payload?.cruises ??
      (Array.isArray(payload) ? payload : []);
    const list = (Array.isArray(raw) ? raw : []).map((item: unknown) =>
      this.normalizeCruiseDto(item),
    );
    const metaSource =
      payload?.current_page != null || payload?.last_page != null
        ? payload
        : response?.current_page != null || response?.last_page != null
          ? response
          : payload;

    return {
      cruises: list,
      meta: this.normalizeSearchMeta(metaSource, list.length),
    };
  }

  /** Fallback gallery when the API doesn't return images */
  private static readonly FALLBACK_CRUISE_IMAGES: string[] = [
    'assets/FakeImage/ships.svg',
    'assets/FakeImage/cruise-ship1.png',
    'assets/FakeImage/cruise-ship.svg',
  ];

  private normalizeCruiseDto(item: any): Cruise {
    const ports = item.visiting_ports ?? item.ports ?? item.itinerary_ports ?? [];
    const visitingPorts = Array.isArray(ports)
      ? ports.map((p: any) =>
          typeof p === 'string' ? p : (p?.name ?? p?.city ?? String(p)),
        )
      : [];

    const fromLoc = item.departure_port ?? item.from_location ?? item.from_port;
    const roundTrip =
      item.round_trip_location ??
      item.roundTripLocation ??
      (typeof fromLoc === 'string'
        ? fromLoc
        : fromLoc?.name
          ? `${fromLoc.city ? `${fromLoc.city}, ` : ''}${fromLoc.name}`
          : '');

    const tripType = String(
      item.trip_type ?? item.tripType ?? 'one_way',
    ).toLowerCase();

    const displayName = item.name ?? item.title ?? '';
    const nightsFromName = displayName.match(/^(\d+)[\s-]*night/i)?.[1];

    const apiImages: string[] = Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : [];
    const heroImage = item.image ?? item.thumbnail ?? apiImages[0] ?? '';
    const images = apiImages.length > 1
      ? apiImages
      : heroImage
        ? [heroImage, ...CruiseSearchService.FALLBACK_CRUISE_IMAGES]
        : [...CruiseSearchService.FALLBACK_CRUISE_IMAGES];

    const hasCorporateFare = !!(item.has_corporate_fare ?? item.hasCorporateFare);
    const policyFields = mapSearchPolicyFields(item);

    return {
      id: Number(item.id),
      name: displayName,
      routeName: item.route_name ?? item.routeName,
      ship: item.ship ?? item.ship_name ?? '',
      nights: Number(
        item.nights ?? item.duration_nights ?? item.duration ?? nightsFromName ?? 0,
      ),
      tripType,
      roundTripLocation: roundTrip || undefined,
      visitingPorts,
      image: images[0],
      images,
      price: Number(item.price ?? item.price_from ?? item.min_price ?? 0),
      currency: item.currency ?? 'SAR',
      starRating: Number(item.star_rating ?? item.rating ?? 0),
      userRating: Number(
        item.user_rating ?? item.guest_rating ?? item.review_count ?? 0,
      ),
      taxIncluded: item.tax_included ?? item.taxIncluded ?? true,
      hasCorporateFare,
      isRecommended: !!(item.is_recommended ?? item.isRecommended),
      policy: item.policy ?? undefined,
      is_in_policy: policyFields.is_in_policy,
      isInPolicy: policyFields.isInPolicy,
      requires_approval: policyFields.requires_approval,
    };
  }

  private normalizeSearchMeta(payload: any, listLength: number): PaginationMeta | null {
    const p = payload?.pagination ?? payload?.meta ?? payload;
    if (!p && listLength === 0) return null;

    if (p?.current_page != null || p?.last_page != null) {
      const currentPage = Math.max(1, Number(p.current_page ?? 1));
      const totalPages = Math.max(1, Number(p.last_page ?? p.total_pages ?? 1));
      const itemsPerPage = Math.max(1, Number(p.per_page ?? p.limit ?? 10));
      const totalItems = Number(p.total ?? p.total_items ?? listLength);
      const hasNextPage =
        p.next_page_url != null
          ? !!p.next_page_url
          : currentPage < totalPages;
      const hasPreviousPage =
        p.prev_page_url != null
          ? !!p.prev_page_url
          : currentPage > 1;
      return {
        currentPage,
        totalPages,
        totalItems: Number.isFinite(totalItems) ? totalItems : listLength,
        itemsPerPage,
        hasNextPage,
        hasPreviousPage,
      };
    }

    if (p?.currentPage != null) {
      return {
        currentPage: Math.max(1, Number(p.currentPage)),
        totalPages: Math.max(1, Number(p.totalPages ?? 1)),
        totalItems: Number(p.totalItems ?? listLength),
        itemsPerPage: Math.max(1, Number(p.itemsPerPage ?? 10)),
        hasNextPage: !!p.hasNextPage,
        hasPreviousPage: !!p.hasPreviousPage,
      };
    }

    return {
      currentPage: 1,
      totalPages: 1,
      totalItems: listLength,
      itemsPerPage: Math.max(listLength, 1),
      hasNextPage: false,
      hasPreviousPage: false,
    };
  }

  private transformTravelersResponse(response: any): CruiseTravelersResponse {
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
}
