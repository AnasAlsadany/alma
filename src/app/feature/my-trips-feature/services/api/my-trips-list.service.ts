import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from 'src/environments/environment';
import type {
  BookingDto,
  BookingsFiltersResponse,
  BookingsListParams,
  BookingsListResponse,
} from '../model/my-trips-api.model';

@Injectable({
  providedIn: 'root',
})
export class MyTripsListService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/bookings`;

  getBookings(params: BookingsListParams): Observable<BookingsListResponse> {
    let httpParams = new HttpParams()
      .set('per_page', params.per_page.toString())
      .set('page', params.page.toString());

    if (params.status === 'upcoming') {
      httpParams = httpParams.set('filter', 'upcoming');
    } else {
      httpParams = httpParams.set('status', params.status);
    }

    if (params.service_type && params.service_type !== 'all') {
      httpParams = httpParams.set('service_type', params.service_type);
    }

    if (params.is_offline === true) {
      httpParams = httpParams.set('is_offline', 'true');
    }

    return this.http
      .get<BookingsListResponse | { data: BookingsListResponse }>(this.baseUrl, {
        params: httpParams,
      })
      .pipe(map((response) => this.normalizeListResponse(response)));
  }

  getFilters(): Observable<BookingsFiltersResponse> {
    return this.http
      .get<
        BookingsFiltersResponse | { data: BookingsFiltersResponse }
      >(`${this.baseUrl}/filters`)
      .pipe(map((response) => this.normalizeFiltersResponse(response)));
  }

  private normalizeListResponse(
    response: BookingsListResponse | { data: BookingsListResponse },
  ): BookingsListResponse {
    const payload = 'data' in response && !Array.isArray(response.data)
      ? response.data
      : (response as BookingsListResponse);

    return {
      data: (payload.data ?? []).map((item) => this.normalizeListItem(item)),
      current_page: payload.current_page ?? 1,
      last_page: payload.last_page ?? 1,
      per_page: payload.per_page ?? 15,
      total: payload.total ?? payload.data?.length ?? 0,
    };
  }

  private normalizeListItem(item: BookingDto): BookingDto {
    const record = item as BookingDto & Record<string, unknown>;
    if (record.booked_by != null) {
      return item;
    }

    const nestedBooking =
      record['booking'] && typeof record['booking'] === 'object' && !Array.isArray(record['booking'])
        ? (record['booking'] as Record<string, unknown>)
        : null;
    const bookedBy =
      record['bookedBy'] ??
      nestedBooking?.['booked_by'] ??
      nestedBooking?.['bookedBy'] ??
      null;

    if (bookedBy == null) {
      return item;
    }

    return { ...item, booked_by: bookedBy as BookingDto['booked_by'] };
  }

  private normalizeFiltersResponse(
    response: BookingsFiltersResponse | { data: BookingsFiltersResponse },
  ): BookingsFiltersResponse {
    const payload =
      'data' in response && response.data && 'statuses' in response.data
        ? response.data
        : (response as BookingsFiltersResponse);

    return {
      statuses: payload.statuses ?? [],
      service_types: payload.service_types ?? [],
    };
  }
}
