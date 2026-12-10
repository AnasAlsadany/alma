import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from 'src/environments/environment';
import type {
  UpcomingBooking,
  UpcomingBookingsListResponse,
} from './models/upcoming-booking.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeExistingTripsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/bookings`;

  getUpcomingBookings(perPage = 50, page = 1): Observable<UpcomingBooking[]> {
    const params = new HttpParams()
      .set('filter', 'upcoming')
      .set('per_page', perPage.toString())
      .set('page', page.toString());

    return this.http
      .get<UpcomingBookingsListResponse | { data: UpcomingBookingsListResponse }>(this.baseUrl, {
        params,
      })
      .pipe(map((response) => this.normalizeListResponse(response).data ?? []));
  }

  private normalizeListResponse(
    response: UpcomingBookingsListResponse | { data: UpcomingBookingsListResponse },
  ): UpcomingBookingsListResponse {
    const payload =
      'data' in response && !Array.isArray(response.data)
        ? response.data
        : (response as UpcomingBookingsListResponse);

    return {
      data: payload.data ?? [],
      current_page: payload.current_page ?? 1,
      last_page: payload.last_page ?? 1,
      per_page: payload.per_page ?? 15,
      total: payload.total ?? payload.data?.length ?? 0,
    };
  }
}
