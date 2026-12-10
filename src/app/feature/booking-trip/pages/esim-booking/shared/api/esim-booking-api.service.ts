import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { EsimCountry, EsimPlan, TravelerDetails } from '../models/esim-plan.model';
import { CreateEsimBookingRequest, EsimBookingResponse } from '../models/esim-booking.model';

@Injectable({
  providedIn: 'root'
})
export class EsimBookingApiService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = `${environment.API_URL}/api/esim`;

  getCountries(region?: 'Local' | 'Regional' | 'Global'): Observable<EsimCountry[]> {
    const params = region ? new HttpParams().set('region', region) : undefined;

    return this.http.get<EsimCountry[]>(`${this.API_BASE_URL}/countries`, { params })
      .pipe(
        catchError(this.handleError)
      );
  }

  getPlans(countryCode: string): Observable<EsimPlan[]> {
    return this.http.get<EsimPlan[]>(`${this.API_BASE_URL}/countries/${countryCode}/plans`)
      .pipe(
        catchError(this.handleError)
      );
  }

  getPlanById(planId: string): Observable<EsimPlan> {
    return this.http.get<EsimPlan>(`${this.API_BASE_URL}/plans/${planId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  createBooking(request: CreateEsimBookingRequest): Observable<EsimBookingResponse> {
    return this.http.post<EsimBookingResponse>(`${this.API_BASE_URL}/bookings`, request)
      .pipe(
        catchError(this.handleError)
      );
  }

  getBooking(bookingId: string): Observable<EsimBookingResponse> {
    return this.http.get<EsimBookingResponse>(`${this.API_BASE_URL}/bookings/${bookingId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  cancelBooking(bookingId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE_URL}/bookings/${bookingId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  private handleError = (error: any): Observable<never> => {
    console.error('EsimBookingApiService Error:', error);
    const errorMessage = error?.error?.message || error?.message || 'An unexpected error occurred';

    return throwError(() => ({
      message: errorMessage,
      status: error?.status,
      originalError: error
    }));
  };
}
