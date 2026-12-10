import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

import type {
  RestrictAirlinePayload,
  RestrictApiResponse,
  RestrictCountryPayload,
  RestrictedAirlineRule,
  RestrictedCountryRule,
  RestrictedSectorRule,
  RestrictSectorPayload,
} from '../models/policy-restrict';

@Injectable({
  providedIn: 'root',
})
export class PolicyRestrictService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.API_URL;

  getRestrictedCountries(): Observable<RestrictApiResponse<RestrictedCountryRule | null>> {
    return this.http.get<RestrictApiResponse<RestrictedCountryRule | null>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-countries`,
    );
  }

  syncRestrictedCountries(
    payload: RestrictCountryPayload,
  ): Observable<RestrictApiResponse<RestrictedCountryRule>> {
    return this.http.put<RestrictApiResponse<RestrictedCountryRule>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-countries/sync`,
      payload,
    );
  }

  getRestrictedAirlines(): Observable<RestrictApiResponse<RestrictedAirlineRule | null>> {
    return this.http.get<RestrictApiResponse<RestrictedAirlineRule | null>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-airlines`,
    );
  }

  syncRestrictedAirlines(
    payload: RestrictAirlinePayload,
  ): Observable<RestrictApiResponse<RestrictedAirlineRule>> {
    return this.http.put<RestrictApiResponse<RestrictedAirlineRule>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-airlines/sync`,
      payload,
    );
  }

  getRestrictedSectors(): Observable<RestrictApiResponse<RestrictedSectorRule[]>> {
    return this.http.get<RestrictApiResponse<RestrictedSectorRule[]>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-sectors`,
    );
  }

  createRestrictedSector(
    payload: RestrictSectorPayload,
  ): Observable<RestrictApiResponse<RestrictedSectorRule>> {
    return this.http.post<RestrictApiResponse<RestrictedSectorRule>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-sectors`,
      payload,
    );
  }

  resetRestrictedCountries(): Observable<RestrictApiResponse<null>> {
    return this.http.delete<RestrictApiResponse<null>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-countries`,
    );
  }

  resetRestrictedAirlines(): Observable<RestrictApiResponse<null>> {
    return this.http.delete<RestrictApiResponse<null>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-airlines`,
    );
  }

  deleteRestrictedSector(sectorId: number): Observable<RestrictApiResponse<null>> {
    return this.http.delete<RestrictApiResponse<null>>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/restricted-sectors/${sectorId}`,
    );
  }
}
