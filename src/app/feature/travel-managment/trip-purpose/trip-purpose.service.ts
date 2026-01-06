import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface TripPurpose {
  id?: number;
  trip_for: string;
  trip_code: string;
  trip_purpose_type: string;
  trip_purpose_description: string;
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
  mandatory_for_all_trips?: boolean;
  is_active?: boolean;
}

export interface UpdateTripPurposeRequest {
  trip_for?: string;
  trip_code?: string;
  trip_purpose_type?: string;
  trip_purpose_description?: string;
  mandatory_for_all_trips?: boolean;
  is_active?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TripPurposeService {
  private API_BASE_URL = environment.API_URL;

  constructor(private http: HttpClient) {}

  // Get all trip purposes
  getAllTripPurposes(params?: { is_active?: boolean }): Observable<TripPurposeResponse> {
    let url = `${this.API_BASE_URL}/api/trip-purposes`;
    if (params) {
      const queryParams = new URLSearchParams();
      if (params.is_active !== undefined) {
        queryParams.append('is_active', params.is_active.toString());
      }
      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }
    }
    return this.http.get<TripPurposeResponse>(url);
  }

  // Get trip purpose by ID
  getTripPurposeById(id: number): Observable<TripPurpose> {
    return this.http.get<TripPurpose>(`${this.API_BASE_URL}/api/trip-purposes/${id}`);
  }

  // Create new trip purpose
  createTripPurpose(tripPurpose: CreateTripPurposeRequest): Observable<TripPurpose> {
    return this.http.post<TripPurpose>(`${this.API_BASE_URL}/api/trip-purposes`, tripPurpose);
  }

  // Update trip purpose
  updateTripPurpose(id: number, tripPurpose: UpdateTripPurposeRequest): Observable<TripPurpose> {
    return this.http.put<TripPurpose>(`${this.API_BASE_URL}/api/trip-purposes/${id}`, tripPurpose);
  }

  // Delete trip purpose
  deleteTripPurpose(id: number): Observable<any> {
    return this.http.delete(`${this.API_BASE_URL}/api/trip-purposes/${id}`);
  }
}
