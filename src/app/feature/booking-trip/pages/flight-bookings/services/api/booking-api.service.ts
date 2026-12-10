import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../../environments/environment.development';
import { BookingRequest, BookingApiResponse } from '../models/booking.model';
import { ETicketApiResponse } from '../models/e-ticket.model';
@Injectable({
    providedIn: 'root'
})
export class BookingApiService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = environment.API_URL;
    createBooking(request: BookingRequest): Observable<BookingApiResponse> {
        return this.http.post<BookingApiResponse>(`${this.apiUrl}/api/flight-bookings`, request);
    }
    getETicket(bookingId: number): Observable<ETicketApiResponse> {
        return this.http.get<ETicketApiResponse>(`${this.apiUrl}/api/flight-bookings/${bookingId}/e-ticket`);
    }
}
