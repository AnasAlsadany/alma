import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

import type {
  CreatedTravelPolicyData,
  TravelPolicyApiResponse,
  TravelPolicyServiceCreatePayload,
} from '../models/travel-policy-payload.model';
import type {
  TravelPolicyServiceUpdatePayload,
  UpdateTravelPolicyPayload,
} from '../models/travel-policy-update.model';
import type {
  TravelPolicyDeleteApiResponse,
  TravelPolicyDetailApiResponse,
  TravelPolicyListApiResponse,
} from '../models/travel-policy-api.model';

export type TravelPolicyListKind = 'travel' | 'lta';

@Injectable({
  providedIn: 'root',
})
export class TravelPoliciesService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.API_URL;

  getForDropdown(): Observable<TravelPolicyListApiResponse> {
    return this.http.get<TravelPolicyListApiResponse>(`${this.apiBaseUrl}/api/v1/travel-policies`);
  }

  getPolicies(kind: TravelPolicyListKind = 'travel'): Observable<TravelPolicyListApiResponse> {
    const params: Record<string, string> =
      kind === 'lta' ? { business_type: 'lta' } : { prevent_type: 'lta' };

    return this.http.get<TravelPolicyListApiResponse>(`${this.apiBaseUrl}/api/v1/travel-policies`, {
      params,
    });
  }

  getById(id: number): Observable<TravelPolicyDetailApiResponse> {
    return this.http.get<TravelPolicyDetailApiResponse>(
      `${this.apiBaseUrl}/api/v1/travel-policies/${id}`,
    );
  }

  create<T extends TravelPolicyServiceCreatePayload = TravelPolicyServiceCreatePayload>(
    payload: T,
  ): Observable<TravelPolicyApiResponse<CreatedTravelPolicyData>> {
    return this.http.post<TravelPolicyApiResponse<CreatedTravelPolicyData>>(
      `${this.apiBaseUrl}/api/v1/travel-policies`,
      payload,
    );
  }

  update<T extends UpdateTravelPolicyPayload = TravelPolicyServiceUpdatePayload>(
    id: number,
    payload: T,
  ): Observable<TravelPolicyApiResponse<CreatedTravelPolicyData>> {
    return this.http.post<TravelPolicyApiResponse<CreatedTravelPolicyData>>(
      `${this.apiBaseUrl}/api/v1/travel-policies`,
      payload,
    );
  }

  delete(id: number): Observable<TravelPolicyDeleteApiResponse> {
    return this.http.delete<TravelPolicyDeleteApiResponse>(
      `${this.apiBaseUrl}/api/v1/travel-policies/${id}`,
    );
  }
}
