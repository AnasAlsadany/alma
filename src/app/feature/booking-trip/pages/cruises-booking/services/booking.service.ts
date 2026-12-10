import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import {
  CruiseBookingRequest,
  CruiseBookingResponse,
} from './models/cruise-booking-request.model';

@Injectable({
  providedIn: 'root',
})
export class CruiseBookingsService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = `${environment.API_URL}/api/cruise/bookings`;

  bookCruise(request: CruiseBookingRequest): Observable<CruiseBookingResponse> {
    return this.http.post<CruiseBookingResponse>(this.API_URL, request);
  }
}
