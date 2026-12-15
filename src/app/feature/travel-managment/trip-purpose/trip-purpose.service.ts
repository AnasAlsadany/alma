import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, map, shareReplay, tap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface TripPurpose {
  id?: number;
  trip_for: string;
  trip_code: string;
  trip_purpose_type: string;
  trip_purpose_description: string;
  trip_purpose?: string;
  mandatory_for_all_trips?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TripPurposeResponse {
  data: TripPurpose[];
  message?: string;
  success?: boolean;
}

export interface CreateTripPurposeRequest {
  trip_for: string;
  trip_code: string;
  trip_purpose_type: string;
  trip_purpose_description: string;
  trip_purpose?: string;
  mandatory_for_all_trips?: boolean;
  is_active?: boolean;
}

export interface UpdateTripPurposeRequest {
  trip_for?: string;
  trip_code?: string;
  trip_purpose_type?: string;
  trip_purpose_description?: string;
  trip_purpose?: string;
  mandatory_for_all_trips?: boolean;
  is_active?: boolean;
}

export interface TripPurposeEnumsResponse {
  success?: boolean;
  message?: string;
  data?: {
    trip_for_options?: Record<string, string>;
    [key: string]: unknown;
  };
}

@Injectable({
  providedIn: 'root'
})
export class TripPurposeService {
  private API_BASE_URL = environment.API_URL;
  private readonly changesSubject = new Subject<void>();
  private tripForOptions$?: Observable<Record<string, string>>;
  readonly changes$ = this.changesSubject.asObservable();

  constructor(private http: HttpClient) {}

  getAllTripPurposes(params?: { is_active?: boolean; search?: string }): Observable<TripPurposeResponse> {
    let url = `${this.API_BASE_URL}/api/trip-purposes`;
    if (params) {
      const queryParams = new URLSearchParams();
      if (params.is_active !== undefined) {
        queryParams.append('is_active', params.is_active.toString());
      }
      const search = params.search?.trim();
      if (search) {
        queryParams.append('search', search);
      }
      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }
    }
    return this.http.get<TripPurposeResponse>(url);
  }

  getTripPurposeById(id: number): Observable<TripPurpose> {
    return this.http.get<TripPurpose>(`${this.API_BASE_URL}/api/trip-purposes/${id}`);
  }

  createTripPurpose(tripPurpose: CreateTripPurposeRequest): Observable<TripPurpose> {
    return this.http.post<TripPurpose>(`${this.API_BASE_URL}/api/trip-purposes`, tripPurpose).pipe(
      tap(() => this.changesSubject.next()),
    );
  }

  updateTripPurpose(id: number, tripPurpose: UpdateTripPurposeRequest): Observable<TripPurpose> {
    return this.http.put<TripPurpose>(`${this.API_BASE_URL}/api/trip-purposes/${id}`, tripPurpose);
  }

  deleteTripPurpose(id: number): Observable<any> {
    return this.http.delete(`${this.API_BASE_URL}/api/trip-purposes/${id}`);
  }

  /** Trip for options from the API, cached once per session. */
  getTripForOptions(): Observable<Record<string, string>> {
    if (!this.tripForOptions$) {
      this.tripForOptions$ = this.http
        .get<TripPurposeEnumsResponse>(
          `${this.API_BASE_URL}/api/trip-purposes/options/enums`,
        )
        .pipe(
          map((response) => response.data?.trip_for_options ?? {}),
          shareReplay(1),
        );
    }
    return this.tripForOptions$;
  }

  /** Archives an active row (DELETE on an active row archives it). */
  archiveTripPurpose(id: number): Observable<any> {
    return this.http.delete(`${this.API_BASE_URL}/api/trip-purposes/${id}`).pipe(
      tap(() => this.changesSubject.next()),
    );
  }

  /** Restores an archived row. */
  unarchiveTripPurpose(id: number): Observable<any> {
    return this.http
      .post(`${this.API_BASE_URL}/api/trip-purposes/${id}/unarchive`, {})
      .pipe(tap(() => this.changesSubject.next()));
  }

  /** Permanently deletes an archived row (DELETE on an archived row). */
  permanentlyDeleteTripPurpose(id: number): Observable<any> {
    return this.http.delete(`${this.API_BASE_URL}/api/trip-purposes/${id}`).pipe(
      tap(() => this.changesSubject.next()),
    );
  }
}
