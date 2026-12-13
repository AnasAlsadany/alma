import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../../../environments/environment';
import { normalizeBookingDetailsResponse } from '../../my-trips-feature/services/utils/mapper/normalizer/booking-details.normalizer';
import type { BookingDetailsApiResponse as MyTripsBookingDetailsApiResponse } from '../../my-trips-feature/services/model/booking-details-api.model';
import { ALLBOOKING_BOOKING_DETAILS_API_PATH } from '../constants/booking-details.constants';
import {
  ALLBOOKING_BOOKINGS_API_PATH,
  ALLBOOKING_BOOKINGS_FILTERS_API_PATH,
} from '../constants/allbooking-list.constants';
import type { BookingDetailsQueryParams } from '../models/booking-details.models';
import type {
  AllBookingFiltersApiResponse,
  AllBookingListApiResponse,
  AllBookingListQueryParams,
} from '../models/allbooking-list.models';
import {
  normalizeAllBookingFiltersResponse,
  normalizeAllBookingListResponse,
} from '../utils/allbooking-list';

@Injectable({
  providedIn: 'root',
})
export class AllBookingApiService {
  private readonly http = inject(HttpClient);
  private readonly bookingsUrl = `${environment.API_URL}${ALLBOOKING_BOOKINGS_API_PATH}`;
  private readonly bookingFiltersUrl = `${environment.API_URL}${ALLBOOKING_BOOKINGS_FILTERS_API_PATH}`;
  private readonly bookingDetailsUrl = `${environment.API_URL}${ALLBOOKING_BOOKING_DETAILS_API_PATH}`;

  getBookingFilters(): Observable<AllBookingFiltersApiResponse> {
    return this.http
      .get<unknown>(this.bookingFiltersUrl)
      .pipe(map((response) => normalizeAllBookingFiltersResponse(response)));
  }

  getBookings(params: AllBookingListQueryParams): Observable<AllBookingListApiResponse> {
    let httpParams = new HttpParams()
      .set('service_type', params.service_type)
      .set('page', String(params.page))
      .set('per_page', String(params.per_page));

    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }

    if (params.business_type) {
      httpParams = httpParams.set('business_type', params.business_type);
    }

    if (params.search) {
      httpParams = httpParams.set('search', params.search);
    }

    return this.http
      .get<unknown>(this.bookingsUrl, { params: httpParams })
      .pipe(map((response) => normalizeAllBookingListResponse(response)));
  }

  getBookingDetails(
    params: BookingDetailsQueryParams,
  ): Observable<MyTripsBookingDetailsApiResponse> {
    const httpParams = new HttpParams()
      .set('trip_id', params.trip_id)
      .set('service_type', params.service_type);

    return this.http
      .get<unknown>(this.bookingDetailsUrl, { params: httpParams })
      .pipe(map((response) => normalizeBookingDetailsResponse(response)));
  }
}
