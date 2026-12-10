import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  DashboardApiResponse,
  DashboardFiltersData,
  DashboardOverviewData,
  DashboardQueryParams,
  DashboardSearchData,
  DashboardServiceData,
  DashboardServiceTypesData,
} from './models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.API_URL}/api/dashboard`;
  private filters$?: Observable<DashboardFiltersData>;
  private serviceTypes$?: Observable<DashboardServiceTypesData>;

  getFilters(): Observable<DashboardFiltersData> {
    this.filters$ ??= this.http
      .get<DashboardApiResponse<DashboardFiltersData>>(`${this.endpoint}/filters`)
      .pipe(
        map((response) => this.unwrap(response, 'Failed to load dashboard filters')),
        shareReplay({ bufferSize: 1, refCount: true }),
      );

    return this.filters$;
  }

  getServiceTypes(): Observable<DashboardServiceTypesData> {
    this.serviceTypes$ ??= this.http
      .get<DashboardApiResponse<DashboardServiceTypesData>>(
        `${this.endpoint}/service-types`,
      )
      .pipe(
        map((response) =>
          this.unwrap(response, 'Failed to load dashboard service types'),
        ),
        shareReplay({ bufferSize: 1, refCount: true }),
      );

    return this.serviceTypes$;
  }

  getOverview(params: DashboardQueryParams): Observable<DashboardOverviewData> {
    return this.http
      .get<DashboardApiResponse<DashboardOverviewData>>(`${this.endpoint}/overview`, {
        params: this.buildParams(params),
      })
      .pipe(
        map((response) => this.unwrap(response, 'Failed to load dashboard overview')),
      );
  }

  getService(
    service: string,
    params: DashboardQueryParams,
  ): Observable<DashboardServiceData> {
    return this.http
      .get<DashboardApiResponse<DashboardServiceData>>(
        `${this.endpoint}/services/${service}`,
        { params: this.buildParams(params) },
      )
      .pipe(
        map((response) =>
          this.unwrap(response, `Failed to load ${service} dashboard`),
        ),
      );
  }

  search(q: string, limit = 20): Observable<DashboardSearchData> {
    let params = new HttpParams().set('q', q);
    if (limit) {
      params = params.set('limit', String(limit));
    }

    return this.http
      .get<DashboardApiResponse<DashboardSearchData>>(`${this.endpoint}/search`, {
        params,
      })
      .pipe(map((response) => this.unwrap(response, 'Failed to search dashboard')));
  }

  export(params: DashboardQueryParams & { section?: 'overview' }): Observable<
    HttpResponse<Blob>
  > {
    return this.http.get(`${this.endpoint}/export`, {
      params: this.buildParams(params),
      responseType: 'blob',
      observe: 'response',
    });
  }

  private unwrap<T>(response: DashboardApiResponse<T>, fallback: string): T {
    if (!response.success) {
      throw new Error(response.message || fallback);
    }
    return response.data;
  }

  private buildParams(query: DashboardQueryParams): HttpParams {
    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return params;
  }
}
