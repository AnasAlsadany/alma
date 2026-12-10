import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface PopularLocationDto {
  id: number | string;
  name: string;
  country: string;
  city?: string;
  code?: string;
  displayName?: string;
}
export interface TitleOption {
  id: number;
  name: string;
}
export interface UpdatePersonalDetailsRequest {
  title: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  passport_number: string;
  passport_issuing_country: string;
  date_of_expiration: string;
  date_of_issue: string;
  date_of_birth: string;
  nationality: string;
  country_of_residence: string;
  mobile_number: string;
  email_address: string;
}

@Injectable({ providedIn: 'root' })
export class TravelerPersonalDetailsService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.API_URL;

  /** Cached popular-locations lookup (used for country dropdowns). */
  private popularLocations$?: Observable<PopularLocationDto[]>;

  /** Updates a traveler's personal details. */
  updatePersonalDetails(
    userId: number,
    payload: UpdatePersonalDetailsRequest,
  ): Observable<unknown> {
    return this.http.put(
      `${this.apiBaseUrl}/api/bookings/users/${userId}/personal-details`,
      payload,
    );
  }

  /** Fetches popular locations, used to build country options. */
  getPopularLocations(limit = 100): Observable<PopularLocationDto[]> {
    this.popularLocations$ ??= this.http
      .get<
        | PopularLocationDto[]
        | { data?: PopularLocationDto[]; locations?: PopularLocationDto[] }
      >(`${this.apiBaseUrl}/api/hotels/locations/popular`, {
        params: new HttpParams().set('limit', String(limit)),
      })
      .pipe(
        map((res) =>
          Array.isArray(res) ? res : (res.data ?? res.locations ?? []),
        ),
        shareReplay(1),
      );
    return this.popularLocations$;
  }

  private titles$?: Observable<TitleOption[]>;
  
    getTitles(): Observable<TitleOption[]> {
      this.titles$ ??= this.http
        .get<TitleOption[]>(`${this.apiBaseUrl}/api/titles`)
        .pipe(shareReplay(1));
      return this.titles$;
    }
}
