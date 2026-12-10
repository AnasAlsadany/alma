import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../../../environments/environment';
import { CabDetailsRequestBody } from '../models/cab-search.models';
import { CabsType } from '../shared/cabs-type.enum';
import { CABS_ENDPOINTS } from '../shared/cabs-endpoints.config';

@Injectable({ providedIn: 'root' })
export class CabsApiService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = environment.API_URL;

  private endpoints(type: CabsType) {
    return CABS_ENDPOINTS[type];
  }

  private apiUrl(path: string): string {
    const base = `${this.API_BASE_URL}/api`;
    if (path.startsWith('/')) return `${base}${path}`;
    return `${base}/${path}`;
  }

  private toHttpParams(query?: Record<string, unknown>): HttpParams {
    let params = new HttpParams();
    if (!query) return params;

    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === undefined || value === '') continue;

      if (Array.isArray(value)) {
        for (const v of value) {
          if (v === null || v === undefined || String(v).trim() === '') continue;
          params = params.append(`${key}[]`, String(v));
        }
        continue;
      }

      params = params.set(key, String(value));
    }

    return params;
  }

  search<TResponse = unknown>(type: CabsType, query: Record<string, unknown>) {
    const { search } = this.endpoints(type);
    return this.http.get<TResponse>(this.apiUrl(search), {
      params: this.toHttpParams(query),
    });
  }

  details<TResponse = unknown>(
    type: CabsType,
    vehicleId: string | number,
    body: CabDetailsRequestBody,
  ) {
    const { vehicleDetails } = this.endpoints(type);
    return this.http.post<TResponse>(
      this.apiUrl(vehicleDetails(vehicleId)),
      this.buildDetailsBody(body),
    );
  }

  private buildDetailsBody(body: CabDetailsRequestBody): Record<string, unknown> {
    const payload: Record<string, unknown> = {
      pickup_location_id: body.pickup_location_id,
      dropoff_location_id: body.dropoff_location_id,
      pickup_date: body.pickup_date,
      pickup_time: body.pickup_time,
    };

    if (body.dropoff_date) {
      payload['dropoff_date'] = body.dropoff_date;
    }
    if (body.dropoff_time) {
      payload['dropoff_time'] = body.dropoff_time;
    }
    if (body.booking_for) {
      payload['booking_for'] = body.booking_for;
    }
    if (body.traveler_id != null) {
      payload['traveler_id'] = body.traveler_id;
    }
    if (body.corporate_id != null) {
      payload['corporate_id'] = body.corporate_id;
    }

    return payload;
  }

  book<TResponse = unknown>(type: CabsType, body: unknown) {
    const { book } = this.endpoints(type);
    return this.http.post<TResponse>(this.apiUrl(book), body);
  }

  myBookings<TResponse = unknown>(type: CabsType) {
    const { myBookings } = this.endpoints(type);
    return this.http.get<TResponse>(this.apiUrl(myBookings));
  }

  approval<TResponse = unknown>(
    type: CabsType,
    bookingId: string | number,
    body: unknown = {},
  ) {
    const { approval } = this.endpoints(type);
    if (!approval) {
      throw new Error(`Approval is not supported for type: ${type}`);
    }
    return this.http.post<TResponse>(this.apiUrl(approval(bookingId)), body);
  }
}

