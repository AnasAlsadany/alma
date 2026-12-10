import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { ApiResponse, Pagination } from '../models/esim-api.model';
import {
  Destination,
  EsimDestinationsParams,
  EsimMeta,
  EsimPlanDetail,
  EsimPlanFilters,
  EsimPlanSummary,
  EsimPolicyContextParams,
  EsimProduct,
} from '../models/esim-catalog.model';

export interface EsimPlansPage {
  plans: EsimPlanSummary[];
  pagination: Pagination;
}


export interface EsimPlansFilterParams {
  page?: number;
  per_page?: number;
  sort_by?: string;
  plan_type?: string | string[];
  source?: string | string[];
  policy?: string;
  min_price?: number;
  max_price?: number;
  country?: string;
  search_country?: string;
  country_search?: string;
}

@Injectable({
  providedIn: 'root',
})
export class EsimCatalogApiService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/esim`;

  getMeta(): Observable<EsimMeta> {
    return this.http.get<ApiResponse<EsimMeta>>(`${this.baseUrl}/meta`).pipe(
      map((response) => response.data),
      catchError((error) => this.errorHandler.handleError(error, 'esim-meta')),
    );
  }

  getDestinations(params?: EsimDestinationsParams): Observable<Destination[]> {
    let httpParams = new HttpParams();
    const search = params?.search?.trim();
    if (search) {
      httpParams = httpParams.set('search', search);
    }

    return this.http
      .get<ApiResponse<Destination[]>>(`${this.baseUrl}/destinations`, {
        params: httpParams,
      })
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-destinations'),
        ),
      );
  }

  getEsim(
    id: number,
    params?: EsimPolicyContextParams,
  ): Observable<EsimProduct> {
    return this.http
      .get<ApiResponse<EsimProduct>>(`${this.baseUrl}/esims/${id}`, {
        params: this.buildPolicyContextParams(params),
      })
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-details'),
        ),
      );
  }

  getEsimPlans(
    id: number,
    params?: EsimPolicyContextParams,
    filterParams?: EsimPlansFilterParams,
  ): Observable<EsimPlansPage> {
    let httpParams = this.buildDetailsQueryParams(params);
    if (params?.per_page != null) {
      httpParams = httpParams.set('per_page', String(params.per_page));
    }
    httpParams = this.applyPlansFilterParams(httpParams, filterParams);

    return this.http
      .get<ApiResponse<EsimPlanSummary[]>>(`${this.baseUrl}/esims/${id}/plans`, {
        params: httpParams,
      })
      .pipe(
        map((response) => ({
          plans: response.data ?? [],
          pagination:
            response.pagination ??
            this.fallbackPlansPagination(response.data ?? []),
        })),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-plans'),
        ),
      );
  }

  private applyPlansFilterParams(
    httpParams: HttpParams,
    filterParams?: EsimPlansFilterParams,
  ): HttpParams {
    if (!filterParams) {
      return httpParams;
    }

    if (filterParams.page != null) {
      httpParams = httpParams.set('page', String(filterParams.page));
    }
    if (filterParams.per_page != null) {
      httpParams = httpParams.set('per_page', String(filterParams.per_page));
    }
    if (filterParams.sort_by) {
      httpParams = httpParams.set('sort_by', filterParams.sort_by);
    }
    if (filterParams.policy) {
      httpParams = httpParams.set('policy', filterParams.policy);
    }
    if (
      filterParams.min_price != null &&
      filterParams.max_price != null &&
      Number.isFinite(filterParams.min_price) &&
      Number.isFinite(filterParams.max_price)
    ) {
      const min = filterParams.min_price;
      const max = Math.max(min, filterParams.max_price);
      httpParams = httpParams.set('min_price', String(min));
      httpParams = httpParams.set('max_price', String(max));
    }

    httpParams = this.appendMultiValueParam(
      httpParams,
      'plan_type',
      filterParams.plan_type,
    );
    httpParams = this.appendMultiValueParam(
      httpParams,
      'source',
      filterParams.source,
    );

    if (filterParams.country?.trim()) {
      httpParams = httpParams.set('country', filterParams.country.trim());
    }
    if (filterParams.search_country?.trim()) {
      httpParams = httpParams.set(
        'search_country',
        filterParams.search_country.trim(),
      );
    }
    if (filterParams.country_search?.trim()) {
      httpParams = httpParams.set(
        'country_search',
        filterParams.country_search.trim(),
      );
    }

    return httpParams;
  }

  private appendMultiValueParam(
    httpParams: HttpParams,
    key: string,
    value?: string | string[],
  ): HttpParams {
    if (value == null) {
      return httpParams;
    }
    const values = (Array.isArray(value) ? value : [value])
      .map((entry) => entry.trim())
      .filter(Boolean);
    if (!values.length) {
      return httpParams;
    }

    return httpParams.set(key, values.join(','));
  }

  private fallbackPlansPagination(plans: EsimPlanSummary[]): Pagination {
    return {
      total: plans.length,
      per_page: plans.length,
      current_page: 1,
      last_page: 1,
      from: plans.length > 0 ? 1 : null,
      to: plans.length > 0 ? plans.length : null,
    };
  }

  getPlanFilters(esimId: number): Observable<EsimPlanFilters> {
    return this.http
      .get<ApiResponse<EsimPlanFilters>>(
        `${this.baseUrl}/esims/${esimId}/plans/filters`,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-plan-filters'),
        ),
      );
  }

  getPlan(
    id: number,
    params?: EsimPolicyContextParams,
  ): Observable<EsimPlanDetail> {
    return this.http
      .get<ApiResponse<EsimPlanDetail>>(`${this.baseUrl}/plans/${id}`, {
        params: this.buildDetailsQueryParams(params),
      })
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-plan-details'),
        ),
      );
  }

  private buildDetailsQueryParams(
    params?: EsimPolicyContextParams,
  ): HttpParams {
    let httpParams = new HttpParams();

    if (params?.booking_for) {
      httpParams = httpParams.set('booking_for', params.booking_for);
    }

    const destinationId = params?.destination_id;
    if (
      destinationId != null &&
      Number.isFinite(destinationId) &&
      destinationId > 0
    ) {
      httpParams = httpParams.set('destination_id', String(destinationId));
    }

    const travelerId =
      params?.traveler_id ?? params?.travelers?.[0]?.traveler_id;
    if (travelerId != null && Number.isFinite(travelerId)) {
      httpParams = httpParams.set('traveler_id', String(travelerId));
    }

    return httpParams;
  }

  private buildPolicyContextParams(
    params?: EsimPolicyContextParams,
  ): HttpParams {
    let httpParams = new HttpParams();

    if (params?.booking_for) {
      httpParams = httpParams.set('booking_for', params.booking_for);
    }

    if (params?.traveler_id != null) {
      httpParams = httpParams.set('traveler_id', String(params.traveler_id));
    }

    params?.travelers?.forEach((traveler, index) => {
      httpParams = httpParams.append(
        `travelers[${index}][traveler_type]`,
        traveler.traveler_type,
      );
      httpParams = httpParams.append(
        `travelers[${index}][traveler_id]`,
        String(traveler.traveler_id),
      );
    });

    if (params?.destination_id != null) {
      httpParams = httpParams.set(
        'destination_id',
        String(params.destination_id),
      );
    }

    if (params?.trip_date) {
      httpParams = httpParams.set('trip_date', params.trip_date);
    }

    if (params?.per_page != null) {
      httpParams = httpParams.set('per_page', String(params.per_page));
    }

    return httpParams;
  }
}
