import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../../environments/environment.development';
import {
  TrainBookingPayRequest,
  TrainBookingRequest,
  TrainBookingResponse,
  TrainETicketResponse
} from '../models/train.model';

@Injectable({
  providedIn: 'root'
})
export class TrainBookingApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL;

  createBooking(payload: TrainBookingRequest): Observable<TrainBookingResponse> {
    return this.http.post<TrainBookingResponse>(`${this.apiUrl}/api/train-bookings`, payload);
  }

  payBooking(bookingId: number, payload: TrainBookingPayRequest): Observable<TrainBookingResponse> {
    return this.http.post<TrainBookingResponse>(`${this.apiUrl}/api/train-bookings/${bookingId}/pay`, payload);
  }

  getETicket(bookingId: number): Observable<TrainETicketResponse> {
    return this.http.get<TrainETicketResponse>(`${this.apiUrl}/api/train-bookings/${bookingId}/e-ticket`);
  }
}
