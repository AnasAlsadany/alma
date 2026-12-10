import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from 'src/environments/environment';
import { normalizeBookingDetailsResponse } from '../utils/mapper/normalizer/booking-details.normalizer';
import type { BookingDetailsApiResponse } from '../model/booking-details-api.model';

export interface CancelBookingRequest {
  service_type: string;
  trip_id: string | number;
}

@Injectable({
  providedIn: 'root',
})
export class BookingDetailsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/bookings/details`;
  private readonly bookingsUrl = `${environment.API_URL}/api/bookings`;

  getDetails(bookingId: string, serviceType: string): Observable<BookingDetailsApiResponse> {
    const params = new HttpParams()
      .set('trip_id', bookingId)
      .set('service_type', serviceType);

    return this.http
      .get<unknown>(this.baseUrl, { params })
      .pipe(map((response) => normalizeBookingDetailsResponse(response)));
  }

  downloadInvoice(
    tripId: string | number,
    serviceType: string,
  ): Observable<HttpResponse<Blob>> {
    return this.downloadBookingFile('invoice/download', tripId, serviceType);
  }

  downloadTicket(
    tripId: string | number,
    serviceType: string,
  ): Observable<HttpResponse<Blob>> {
    return this.downloadBookingFile('ticket/download', tripId, serviceType);
  }

  cancelBooking(tripId: string, serviceType: string): Observable<unknown> {
    const payload: CancelBookingRequest = {
      service_type: serviceType,
      trip_id: this.normalizeTripId(tripId),
    };

    return this.http.post<unknown>(`${this.bookingsUrl}/cancel`, payload);
  }

  private downloadBookingFile(
    path: 'invoice/download' | 'ticket/download',
    tripId: string | number,
    serviceType: string,
  ): Observable<HttpResponse<Blob>> {
    const params = new HttpParams()
      .set('trip_id', String(tripId))
      .set('service_type', serviceType);

    return this.http.get(`${this.bookingsUrl}/${path}`, {
      params,
      responseType: 'blob',
      observe: 'response',
    });
  }

  private normalizeTripId(tripId: string): string | number {
    const parsed = Number(tripId);
    return Number.isNaN(parsed) ? tripId : parsed;
  }
}
