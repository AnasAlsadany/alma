import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  HolidayApiEnvelope,
  HolidayCitiesData,
  SearchHolidayPackages,
  HolidaySearchData,
} from '../models/holiday-search.models';
import { HolidayMetaData } from '../models/holiday-filters.models';
import {
  HolidayPackageDetails,
  HolidayPackageDetailsQuery,
} from '../models/holiday-package.models';
import { HolidayTabKey } from '../models/holiday-tabs.models';
import {
  HolidayFarePreview,
  HolidayFarePreviewRequest,
} from '../models/holiday-fare.models';

@Injectable({
  providedIn: 'root',
})
export class HolidayPackagesService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly apiBase = `${environment.API_URL}/api/holiday-packages`;

  getCities(page = 1, perPage = 50): Observable<HolidayCitiesData> {
    const cappedPerPage = Math.min(Math.max(perPage, 1), 50);
    const params = new HttpParams()
      .set('page', String(page))
      .set('per_page', String(cappedPerPage));

    return this.http
      .get<HolidayApiEnvelope<HolidayCitiesData>>(`${this.apiBase}/cities`, { params })
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'holiday-cities')),
      );
  }

  getMeta(): Observable<HolidayMetaData> {
    return this.http
      .get<HolidayApiEnvelope<HolidayMetaData>>(`${this.apiBase}/meta`)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'holiday-meta')),
      );
  }

  search(request: SearchHolidayPackages): Observable<HolidaySearchData> {
    return this.http
      .post<HolidayApiEnvelope<HolidaySearchData>>(`${this.apiBase}/search`, request)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'holiday-search')),
      );
  }

  getPackageDetails(
    packageId: number,
    query: HolidayPackageDetailsQuery,
  ): Observable<HolidayPackageDetails> {
    let params = new HttpParams()
      .set('adults', String(query.adults))
      .set('children', String(query.children))
      .set('departure_date', query.departure_date)
      .set('booking_for', query.booking_for);

    if (query.traveler_id?.length) {
      for (const id of query.traveler_id) {
        params = params.append('traveler_id', String(id));
      }
    }

    return this.http
      .get<HolidayApiEnvelope<HolidayPackageDetails>>(
        `${this.apiBase}/packages/${packageId}`,
        { params },
      )
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'holiday-details')),
      );
  }

  getPackageTab<T>(
    packageId: number,
    tab: HolidayTabKey,
    departureDate: string,
  ): Observable<T> {
    const params = new HttpParams().set('departure_date', departureDate);
    return this.http
      .get<HolidayApiEnvelope<T>>(`${this.apiBase}/packages/${packageId}/tabs/${tab}`, { params })
      // Only departure_date is required for holiday tab endpoints.
      // (Other search params like adults/children/traveler_id are not sent.)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, `holiday-tab-${tab}`)),
      );
  }

  getFarePreview(request: HolidayFarePreviewRequest): Observable<HolidayFarePreview> {
    return this.http
      .post<HolidayApiEnvelope<HolidayFarePreview>>(`${this.apiBase}/fare-preview`, request)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'holiday-fare-preview')),
      );
  }
}
