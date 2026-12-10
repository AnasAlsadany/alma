import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from 'src/environments/environment';
import type {
  OfflineBookingPayload,
  OfflineCheckResponse,
  OfflineCreateResponse,
  OfflineImportResponse,
  OfflineLookupItem,
  OfflineOptionsResponse,
  OfflineServiceReference,
  OfflineServiceType,
  OfflineSourceLookupItem,
} from '../models/offline-bookings.model';

const SKIP_LOADING = { headers: { 'skip-loading': 'true' } };

@Injectable({ providedIn: 'root' })
export class OfflineBookingsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/offline-bookings`;

  getOptions(): Observable<OfflineOptionsResponse> {
    return this.http
      .get<OfflineOptionsResponse | { data: OfflineOptionsResponse }>(`${this.baseUrl}/options`)
      .pipe(map((res) => this.unwrap(res)));
  }

  searchCorporates(search = ''): Observable<OfflineLookupItem[]> {
    const params = new HttpParams().set('search', search);
    return this.http
      .get<OfflineLookupItem[] | { data: OfflineLookupItem[] }>(
        `${this.baseUrl}/lookups/corporates`,
        { params },
      )
      .pipe(map((res) => this.unwrapList(res)));
  }

  getTravelers(corporateId: number): Observable<OfflineLookupItem[]> {
    const params = new HttpParams().set('corporate_id', corporateId.toString());
    return this.http
      .get<OfflineLookupItem[] | { data: OfflineLookupItem[] }>(
        `${this.baseUrl}/lookups/travelers`,
        { params },
      )
      .pipe(map((res) => this.unwrapList(res)));
  }

  getBillingEntities(travelerId: number): Observable<OfflineLookupItem[]> {
    const params = new HttpParams().set('traveler_id', travelerId.toString());
    return this.http
      .get<OfflineLookupItem[] | { data: OfflineLookupItem[] }>(
        `${this.baseUrl}/lookups/billing-entities`,
        { params },
      )
      .pipe(map((res) => this.unwrapList(res)));
  }

  getCostCenters(travelerId: number): Observable<OfflineLookupItem[]> {
    const params = new HttpParams().set('traveler_id', travelerId.toString());
    return this.http
      .get<OfflineLookupItem[] | { data: OfflineLookupItem[] }>(
        `${this.baseUrl}/lookups/cost-centers`,
        { params },
      )
      .pipe(map((res) => this.unwrapList(res)));
  }

  getSources(corporateId: number, serviceType: OfflineServiceType): Observable<OfflineSourceLookupItem[]> {
    const params = new HttpParams()
      .set('corporate_id', corporateId.toString())
      .set('service_type', serviceType);
    return this.http
      .get<OfflineSourceLookupItem[] | { data: OfflineSourceLookupItem[] }>(
        `${this.baseUrl}/lookups/sources`,
        { params },
      )
      .pipe(map((res) => this.unwrapList(res)));
  }

  getServiceReference(service: OfflineServiceType): Observable<OfflineServiceReference> {
    return this.http
      .get<OfflineServiceReference | { data: OfflineServiceReference }>(
        `${this.baseUrl}/${service}/reference`,
      )
      .pipe(map((res) => this.unwrap(res)));
  }

  getExcursionLocations(excursionType: string): Observable<OfflineLookupItem[]> {
    return this.getExcursionLookup('locations', { excursion_type: excursionType });
  }

  getExcursionCategories(excursionType: string): Observable<OfflineLookupItem[]> {
    return this.getExcursionLookup('categories', { excursion_type: excursionType });
  }

  getExcursionActivities(
    excursionType: string,
    locationId?: number | null,
  ): Observable<OfflineLookupItem[]> {
    const params: Record<string, string | number> = { excursion_type: excursionType };
    if (locationId) {
      params['location_id'] = locationId;
    }
    return this.getExcursionLookup('activities', params);
  }

  getExcursionPackages(activityId: number): Observable<OfflineLookupItem[]> {
    return this.getExcursionLookup('packages', { activity_id: activityId });
  }

  getExcursionShowtimes(
    activityId: number,
    activityDate: string,
  ): Observable<OfflineLookupItem[]> {
    return this.getExcursionLookup('showtimes', {
      activity_id: activityId,
      activity_date: activityDate,
    });
  }

  getExcursionSeats(movieShowtimeId: number): Observable<OfflineLookupItem[]> {
    return this.getExcursionLookup('seats', { movie_showtime_id: movieShowtimeId });
  }

  getExcursionFnb(movieShowtimeId: number): Observable<OfflineLookupItem[]> {
    return this.getExcursionLookup('fnb', { movie_showtime_id: movieShowtimeId });
  }

  checkBooking(payload: OfflineBookingPayload): Observable<OfflineCheckResponse> {
    const { action: _action, ...body } = payload;
    return this.http
      .post<OfflineCheckResponse | { data: OfflineCheckResponse }>(
        `${this.baseUrl}/check`,
        body,
      )
      .pipe(map((res) => this.unwrap(res)));
  }

  createBooking(payload: OfflineBookingPayload): Observable<OfflineCreateResponse> {
    return this.http
      .post<OfflineCreateResponse | { data: OfflineCreateResponse }>(
        this.baseUrl,
        payload,
      )
      .pipe(map((res) => this.unwrap(res)));
  }

  downloadTemplate(service: OfflineServiceType): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${service}/template`, {
      responseType: 'blob',
    });
  }

  importBookings(
    service: OfflineServiceType,
    formData: FormData,
  ): Observable<OfflineImportResponse> {
    return this.http
      .post<OfflineImportResponse | { data: OfflineImportResponse }>(
        `${this.baseUrl}/${service}/import`,
        formData,
      )
      .pipe(map((res) => this.unwrap(res)));
  }

  private getExcursionLookup(
    path: string,
    query: Record<string, string | number>,
  ): Observable<OfflineLookupItem[]> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      params = params.set(key, String(value));
    }
    return this.http
      .get<OfflineLookupItem[] | { data: OfflineLookupItem[] }>(
        `${this.baseUrl}/lookups/excursion/${path}`,
        { params, ...SKIP_LOADING },
      )
      .pipe(map((res) => this.unwrapList(res)));
  }

  private unwrap<T>(response: T | { data: T }): T {
    if (response && typeof response === 'object' && 'data' in response) {
      return (response as { data: T }).data;
    }
    return response as T;
  }

  private unwrapList<T>(response: T[] | { data: unknown }): T[] {
    const list = this.unwrap(response as T[] | { data: T[] });
    return flattenLookupList(list) as T[];
  }
}

function flattenLookupList(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (item && typeof item === 'object' && Array.isArray((item as { seats?: unknown[] }).seats)) {
        return (item as { seats: unknown[] }).seats;
      }
      return [item];
    });
  }
  if (!value || typeof value !== 'object') {
    return [];
  }
  const obj = value as Record<string, unknown>;
  for (const key of ['seats', 'items', 'data', 'fnb', 'meals', 'packages', 'activities', 'locations', 'categories', 'showtimes']) {
    if (Array.isArray(obj[key])) {
      return flattenLookupList(obj[key]);
    }
  }
  if (Array.isArray(obj['rows'])) {
    return flattenLookupList(obj['rows']);
  }
  const grouped = Object.values(obj);
  if (grouped.length > 0 && grouped.every((item) => Array.isArray(item))) {
    return grouped.flat();
  }
  return [];
}
