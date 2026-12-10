import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { HotelBookingRequest, HotelBookingResponse } from './models/hotel-booking-request.model';

@Injectable({
  providedIn: 'root'
})
export class HotelBookingService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = `${environment.API_URL}/api/hotels/bookings`;

  bookHotel(request: HotelBookingRequest): Observable<HotelBookingResponse> {
    return this.http.post<HotelBookingResponse>(this.API_URL, request);
  }
}
