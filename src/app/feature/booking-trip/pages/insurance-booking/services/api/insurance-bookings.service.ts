import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  InsuranceBookingRequest,
  InsuranceBookingResponse,
} from '../models/insurance-booking-request.model';

@Injectable({
  providedIn: 'root',
})
export class InsuranceBookingsService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly endpoint = `${environment.API_URL}/api/insurance/bookings`;

  createBooking(request: InsuranceBookingRequest): Observable<InsuranceBookingResponse> {
    return this.http
      .post<InsuranceBookingResponse>(this.endpoint, request)
      .pipe(catchError((error) => this.errorHandler.handleError(error, 'insurance-booking')));
  }
}
