import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError } from 'rxjs';
import { environment } from '../../../../../../../environments/environment.development';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  ApiExcursionType,
  ExcursionLocation,
  ExcursionMeta,
  ExcursionSearchPagination,
  ExcursionSearchRequest,
  ExcursionSearchResult,
  ExcursionActivityMap,
} from '../models/excursion-search.model';
import type { ExcursionFiltersData } from '../models/excursion-filters.model';
import type { ExcursionMovieFarePreviewRequest } from '../models/excursion-fare.model';
import { asRecord } from '../../utils/excursion.util';
import {
  mapLocationLabel,
  normalizeActivityMap,
  normalizeDayParts,
  normalizeFiltersData,
  normalizeMapPins,
  normalizeMovieFormats,
} from '../../utils/excursion-api-normalize.util';

export { mapLocationLabel } from '../../utils/excursion-api-normalize.util';

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
  pagination?: ExcursionSearchPagination;
  meta?: unknown;
}

@Injectable({
  providedIn: 'root',
})
export class ExcursionApiService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/excursion`;

  getMeta(excursionType?: ApiExcursionType): Observable<ExcursionMeta> {
    let params = new HttpParams();
    if (excursionType) {
      params = params.set('excursion_type', excursionType);
    }

    return this.http
      .get<ApiEnvelope<ExcursionMeta> | ExcursionMeta>(`${this.baseUrl}/meta`, {
        params,
      })
      .pipe(
        map((response) => this.unwrap(response)),
        map((data) => ({
          excursion_type: data?.excursion_type,
          locations: Array.isArray(data?.locations) ? data.locations : [],
          categories: Array.isArray(data?.categories) ? data.categories : [],
          movie_day_parts: normalizeDayParts(data?.movie_day_parts),
          movie_formats: normalizeMovieFormats(data?.movie_formats),
        })),
        catchError((error) => this.errorHandler.handleError(error, 'excursion-meta')),
      );
  }

  getLocations(query?: string): Observable<ExcursionLocation[]> {
    let params = new HttpParams();
    if (query?.trim()) {
      params = params.set('q', query.trim());
    }

    return this.http
      .get<ApiEnvelope<ExcursionLocation[]> | ExcursionLocation[]>(
        `${this.baseUrl}/locations`,
        { params },
      )
      .pipe(
        map((response) => {
          const data = this.unwrap(response);
          return Array.isArray(data) ? data : [];
        }),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-locations'),
        ),
      );
  }

  search(request: ExcursionSearchRequest): Observable<ExcursionSearchResult> {
    return this.http
      .post<ApiEnvelope<Array<Record<string, unknown>>>>(
        `${this.baseUrl}/search`,
        this.buildSearchBody(request),
      )
      .pipe(
        map((response) => {
          const items = Array.isArray(response?.data) ? response.data : [];
          const pagination = response?.pagination ?? {
            total: items.length,
            per_page: request.per_page ?? items.length,
            current_page: request.page ?? 1,
            last_page: 1,
          };
          const meta = asRecord(response?.meta);
          return {
            items,
            pagination,
            map_pins: normalizeMapPins(meta['map_pins']),
          };
        }),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-search'),
        ),
      );
  }

  getSearchFilters(excursionType: ApiExcursionType): Observable<ExcursionFiltersData> {
    const params = new HttpParams().set('excursion_type', excursionType);

    return this.http
      .get<ApiEnvelope<Record<string, unknown>> | Record<string, unknown>>(
        `${this.baseUrl}/search/filters`,
        { params },
      )
      .pipe(
        map((response) =>
          normalizeFiltersData(this.unwrap(response) as Record<string, unknown>),
        ),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-filters'),
        ),
      );
  }

  getActivityMap(activityId: number): Observable<ExcursionActivityMap> {
    return this.http
      .get<ApiEnvelope<Record<string, unknown>> | Record<string, unknown>>(
        `${this.baseUrl}/activities/${activityId}/map`,
      )
      .pipe(
        map((response) => normalizeActivityMap(this.unwrap(response) as Record<string, unknown>)),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-map', false),
        ),
      );
  }

  getActivityDetails(
    activityId: number,
    body: Record<string, unknown>,
  ): Observable<Record<string, unknown>> {
    return this.http
      .post<ApiEnvelope<Record<string, unknown>>>(
        `${this.baseUrl}/activities/${activityId}/details`,
        body,
      )
      .pipe(
        map((response) => this.unwrap(response) ?? {}),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-details'),
        ),
      );
  }

  getAvailability(
    activityId: number,
    body: Record<string, unknown>,
  ): Observable<Record<string, unknown>> {
    return this.http
      .post<ApiEnvelope<Record<string, unknown>>>(
        `${this.baseUrl}/activities/${activityId}/availability`,
        body,
      )
      .pipe(
        map((response) => this.unwrap(response) ?? {}),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-availability'),
        ),
      );
  }

  getFarePreview(body: Record<string, unknown>): Observable<Record<string, unknown>> {
    return this.http
      .post<ApiEnvelope<Record<string, unknown>>>(`${this.baseUrl}/fare-preview`, body)
      .pipe(
        map((response) => this.unwrap(response) ?? {}),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-fare-preview'),
        ),
      );
  }

  getMovieFarePreview(
    request: ExcursionMovieFarePreviewRequest,
  ): Observable<Record<string, unknown>> {
    return this.http
      .post<ApiEnvelope<Record<string, unknown>>>(
        `${this.baseUrl}/fare-preview`,
        request,
      )
      .pipe(
        map((response) => this.unwrap(response) ?? {}),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-movie-fare-preview'),
        ),
      );
  }

  createBooking(
    body: Record<string, unknown>,
  ): Observable<Record<string, unknown>> {
    return this.http
      .post<ApiEnvelope<Record<string, unknown>>>(`${this.baseUrl}/bookings`, body)
      .pipe(
        map((response) => this.unwrap(response) ?? {}),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-book'),
        ),
      );
  }

  /**
   * @deprecated Use `createBooking` with `booking_status: 'hold'`.
   * Kept as an alias so any leftover callers never hit `/bookings/hold`.
   */
  holdBooking(
    body: Record<string, unknown>,
  ): Observable<Record<string, unknown>> {
    return this.createBooking(body);
  }

  getShowtimeOptions(
    activityId: number,
    activityDate: string,
    extras?: { cinemaId?: number; formatId?: number },
  ): Observable<Record<string, unknown>> {
    let params = new HttpParams().set('activity_date', activityDate);
    if (extras?.cinemaId) {
      params = params.set('cinema_id', String(extras.cinemaId));
    }
    if (extras?.formatId) {
      params = params.set('format_id', String(extras.formatId));
    }
    return this.http
      .get<ApiEnvelope<Record<string, unknown>> | Record<string, unknown>>(
        `${this.baseUrl}/activities/${activityId}/showtimes/options`,
        { params },
      )
      .pipe(
        map((response) => this.unwrap(response) as Record<string, unknown>),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-showtime-options'),
        ),
      );
  }

  getShowtimes(
    activityId: number,
    body: Record<string, unknown>,
  ): Observable<Record<string, unknown>> {
    return this.http
      .post<ApiEnvelope<Record<string, unknown>>>(
        `${this.baseUrl}/activities/${activityId}/showtimes`,
        body,
      )
      .pipe(
        map((response) => this.unwrap(response) ?? {}),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-showtimes'),
        ),
      );
  }

  getMovieTerms(showtimeId: number): Observable<Record<string, unknown>> {
    return this.http
      .get<ApiEnvelope<Record<string, unknown>> | Record<string, unknown>>(
        `${this.baseUrl}/movie/showtimes/${showtimeId}/terms`,
      )
      .pipe(
        map((response) => this.unwrap(response) as Record<string, unknown>),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-movie-terms'),
        ),
      );
  }

  getMovieSeats(showtimeId: number): Observable<Record<string, unknown>> {
    return this.http
      .get<ApiEnvelope<Record<string, unknown>> | Record<string, unknown>>(
        `${this.baseUrl}/movie/showtimes/${showtimeId}/seats`,
      )
      .pipe(
        map((response) => this.unwrap(response) as Record<string, unknown>),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-movie-seats'),
        ),
      );
  }

  getMovieFnb(showtimeId: number): Observable<Record<string, unknown>> {
    return this.http
      .get<ApiEnvelope<Record<string, unknown>> | Record<string, unknown>>(
        `${this.baseUrl}/movie/showtimes/${showtimeId}/fnb`,
      )
      .pipe(
        map((response) => this.unwrap(response) as Record<string, unknown>),
        catchError((error) =>
          this.errorHandler.handleError(error, 'excursion-movie-fnb', false),
        ),
      );
  }

  private buildSearchBody(request: ExcursionSearchRequest): Record<string, unknown> {
    const body: Record<string, unknown> = {
      excursion_type: request.excursion_type,
      location_id: request.location_id,
      activity_date: request.activity_date,
      adults: request.adults,
    };

    if (request.booking_for) {
      body['booking_for'] = request.booking_for;
    }

    if (request.travelers?.length) {
      body['travelers'] = request.travelers;
    }

    if (request.page) {
      body['page'] = request.page;
    }

    if (request.per_page) {
      body['per_page'] = request.per_page;
    }

    if (request.excursion_type === 'all_activity' && request.category_id) {
      body['category_id'] = request.category_id;
    }

    if (request.excursion_type === 'all_activity' && request.category_ids?.length) {
      body['category_ids'] = request.category_ids;
    }

    if (request.excursion_type === 'dining' && request.time) {
      body['time'] = request.time;
    }

    if (request.excursion_type === 'dining' && request.cuisine?.length) {
      body['cuisine'] = request.cuisine;
    }

    if (request.excursion_type === 'dining' && request.dining_options?.length) {
      body['dining_options'] = request.dining_options;
    }

    if (request.excursion_type === 'dining' && request.seating_options?.length) {
      body['seating_options'] = request.seating_options;
    }

    if (request.excursion_type === 'dining' && request.accessibility?.length) {
      body['accessibility'] = request.accessibility;
    }

    if (request.excursion_type === 'dining' && request.area) {
      body['area'] = request.area;
    }

    if (request.excursion_type === 'dining' && request.top_rated) {
      body['top_rated'] = true;
    }

    if (request.excursion_type === 'movie' && request.genres?.length) {
      body['genres'] = request.genres;
    }

    if (request.excursion_type === 'movie' && request.languages?.length) {
      body['languages'] = request.languages;
    }

    if (request.excursion_type === 'movie' && request.format_id) {
      body['format_id'] = request.format_id;
    }

    if (request.excursion_type === 'movie' && request.formats?.length) {
      body['formats'] = request.formats;
    }

    if (request.sort) {
      body['sort'] = request.sort;
    }

    if (request.provider_id) {
      body['provider_id'] = request.provider_id;
    }

    if (request.min_price != null) {
      body['min_price'] = request.min_price;
    }

    if (request.max_price != null) {
      body['max_price'] = request.max_price;
    }

    if (request.guide_languages?.length) {
      body['guide_languages'] = request.guide_languages;
    }

    if (request.min_duration_minutes != null) {
      body['min_duration_minutes'] = request.min_duration_minutes;
    }

    if (request.max_duration_minutes != null) {
      body['max_duration_minutes'] = request.max_duration_minutes;
    }

    return body;
  }

  private unwrap<T>(response: ApiEnvelope<T> | T): T {
    if (response && typeof response === 'object' && 'data' in response) {
      return ((response as ApiEnvelope<T>).data ?? {}) as T;
    }
    return response as T;
  }
}
