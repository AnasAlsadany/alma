import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject, map, shareReplay, tap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import {
  CreateTripPurposeRequest,
  TripPurpose,
  TripPurposeApiResponse,
  TripPurposeEnums,
  TripPurposeListParams,
  TripPurposeSelectOption,
  UpdateTripPurposeRequest,
} from './model/trip-purpose.model';

@Injectable({
  providedIn: 'root',
})
export class TripPurposeService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = environment.API_URL;
  private readonly basePath = `${this.API_BASE_URL}/api/trip-purposes`;

  private readonly changesSubject = new Subject<void>();
  readonly changes$ = this.changesSubject.asObservable();

  private enumsCache$?: Observable<TripPurposeEnums>;

  getAllTripPurposes(
    params?: TripPurposeListParams
  ): Observable<TripPurposeApiResponse<TripPurpose[]>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.is_active !== undefined) {
        httpParams = httpParams.set('is_active', String(params.is_active));
      }
      const search = params.search?.trim();
      if (search) {
        httpParams = httpParams.set('search', search);
      }
      if (params.trip_for) {
        httpParams = httpParams.set('trip_for', params.trip_for);
      }
      if (params.trip_purpose_type) {
        httpParams = httpParams.set('trip_purpose_type', params.trip_purpose_type);
      }
      if (params.mandatory_for_all_trips !== undefined) {
        httpParams = httpParams.set(
          'mandatory_for_all_trips',
          String(params.mandatory_for_all_trips)
        );
      }
      if (params.user_id !== undefined) {
        httpParams = httpParams.set('user_id', String(params.user_id));
      }
    }

    return this.http.get<TripPurposeApiResponse<TripPurpose[]>>(this.basePath, {
      params: httpParams,
    });
  }

  getTripPurposeById(id: number): Observable<TripPurposeApiResponse<TripPurpose>> {
    return this.http.get<TripPurposeApiResponse<TripPurpose>>(`${this.basePath}/${id}`);
  }

  createTripPurpose(
    tripPurpose: CreateTripPurposeRequest
  ): Observable<TripPurposeApiResponse<TripPurpose>> {
    return this.http
      .post<TripPurposeApiResponse<TripPurpose>>(this.basePath, tripPurpose)
      .pipe(tap(() => this.changesSubject.next()));
  }

  updateTripPurpose(
    id: number,
    tripPurpose: UpdateTripPurposeRequest
  ): Observable<TripPurposeApiResponse<TripPurpose>> {
    return this.http
      .put<TripPurposeApiResponse<TripPurpose>>(`${this.basePath}/${id}`, tripPurpose)
      .pipe(tap(() => this.changesSubject.next()));
  }

  /** Active → archive; Archived → permanent delete */
  deleteTripPurpose(id: number): Observable<TripPurposeApiResponse<unknown>> {
    return this.http
      .delete<TripPurposeApiResponse<unknown>>(`${this.basePath}/${id}`)
      .pipe(tap(() => this.changesSubject.next()));
  }

  unarchiveTripPurpose(id: number): Observable<TripPurposeApiResponse<TripPurpose>> {
    return this.http
      .post<TripPurposeApiResponse<TripPurpose>>(`${this.basePath}/${id}/unarchive`, {})
      .pipe(tap(() => this.changesSubject.next()));
  }

  /** Cache once per session for dropdowns */
  getEnumOptions(): Observable<TripPurposeEnums> {
    if (!this.enumsCache$) {
      this.enumsCache$ = this.http
        .get<TripPurposeApiResponse<TripPurposeEnums>>(`${this.basePath}/options/enums`)
        .pipe(
          map((response) => response.data),
          shareReplay(1)
        );
    }
    return this.enumsCache$;
  }

  mapEnumOptions(options?: Record<string, string>): TripPurposeSelectOption[] {
    if (!options) {
      return [];
    }
    return Object.entries(options).map(([value, label]) => ({ value, label }));
  }
}
