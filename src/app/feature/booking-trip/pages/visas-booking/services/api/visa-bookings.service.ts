import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  VisaBookingRequest,
  VisaBookingResponse,
} from '../models/visa-booking-request.model';

@Injectable({
  providedIn: 'root',
})
export class VisaBookingsService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly endpoint = `${environment.API_URL}/api/visa/bookings`;

  createBooking(request: VisaBookingRequest): Observable<VisaBookingResponse> {
    const formData = new FormData();

    formData.append('booking_for', request.booking_for);
    formData.append('visa_plan_id', String(request.visa_plan_id));
    formData.append('visa_type', String(request.visa_type));
    formData.append('departure_date', request.departure_date);

    // Laravel multipart expects array fields via bracket notation, not JSON strings.
    request.travelers.forEach((traveler, index) => {
      formData.append(`travelers[${index}][traveler_type]`, traveler.traveler_type);
      formData.append(`travelers[${index}][traveler_id]`, String(traveler.traveler_id));
    });

    if (request.return_date) {
      formData.append('return_date', request.return_date);
    }
    if (request.entry_type) {
      formData.append('entry_type', request.entry_type);
    }
    if (request.location_id != null) {
      formData.append('location_id', String(request.location_id));
    }
    if (request.visa_destination_id != null) {
      formData.append('visa_destination_id', String(request.visa_destination_id));
    }
    if (request.adults != null) {
      formData.append('adults', String(request.adults));
    }
    if (request.children != null) {
      formData.append('children', String(request.children));
    }
    if (request.booking_status) {
      formData.append('booking_status', request.booking_status);
    }
    if (request.payment_method) {
      formData.append('payment_method', request.payment_method);
    }
    if (request.billing_entity) {
      this.appendObject(
        formData,
        'billing_entity',
        request.billing_entity as unknown as Record<string, unknown>,
      );
    }

    formData.append('passport_details', request.passport_details);
    formData.append('medical_report', request.medical_report);
    formData.append('exit_reentry_permit', request.exit_reentry_permit);
    formData.append('bank_statement', request.bank_statement);

    return this.http
      .post<VisaBookingResponse>(this.endpoint, formData)
      .pipe(catchError((error) => this.errorHandler.handleError(error, 'visa-booking')));
  }

  private appendObject(
    formData: FormData,
    prefix: string,
    value: Record<string, unknown>,
  ): void {
    Object.entries(value).forEach(([key, entry]) => {
      if (entry === undefined || entry === null) return;
      formData.append(
        `${prefix}[${key}]`,
        typeof entry === 'boolean' ? (entry ? '1' : '0') : String(entry),
      );
    });
  }
}
