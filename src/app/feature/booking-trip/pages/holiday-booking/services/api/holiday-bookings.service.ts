import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  HolidayBookingRequest,
  HolidayBookingResponse,
} from '../models/holiday-booking-request.model';

@Injectable({
  providedIn: 'root',
})
export class HolidayBookingsService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly endpoint = `${environment.API_URL}/api/holiday-packages/bookings`;

  createBooking(request: HolidayBookingRequest): Observable<HolidayBookingResponse> {
    return this.http
      .post<HolidayBookingResponse>(this.endpoint, request)
      .pipe(catchError((error) => this.errorHandler.handleError(error, 'holiday-booking')));
  }
}
