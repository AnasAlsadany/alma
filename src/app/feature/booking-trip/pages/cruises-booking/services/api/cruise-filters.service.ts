import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  CruiseFiltersResponse,
  CruiseFiltersData,
  CruisePriceRange,
} from '../models/cruise-filters.models';

@Injectable({
  providedIn: 'root',
})
export class CruiseFiltersService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly API_BASE_URL = environment.API_URL;
  private readonly FILTERS_ENDPOINT = `${this.API_BASE_URL}/api/cruise/search/filters`;

  private filtersCache$?: Observable<CruiseFiltersData>;

  getFilters(
    forceRefresh: boolean = false,
    queryParams?: Record<string, string | number | boolean | undefined>,
  ): Observable<CruiseFiltersData> {
    if (!forceRefresh && this.filtersCache$ && !queryParams) {
      return this.filtersCache$;
    }

    let params = new HttpParams();
    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, String(value));
        }
      });
    }

    const request$ = this.http
      .get<CruiseFiltersResponse>(this.FILTERS_ENDPOINT, { params })
      .pipe(
        map((response) => {
          if (response.success === false) {
            throw new Error(response.message || 'Failed to fetch cruise filters');
          }
          return this.normalizeFiltersData(response.data);
        }),
        catchError((error) => this.errorHandler.handleError(error, 'cruise-filters')),
        shareReplay(1),
      );

    if (!queryParams) {
      this.filtersCache$ = request$;
    }

    return request$;
  }

  clearCache(): void {
    this.filtersCache$ = undefined;
  }

  private normalizeFiltersData(raw: CruiseFiltersData): CruiseFiltersData {
    const price = raw.price_range ?? ({ min: 0, max: 0 } as CruisePriceRange);

    return {
      sort_options: Array.isArray(raw.sort_options) ? raw.sort_options : [],
      sources: Array.isArray(raw.sources) ? raw.sources : [],
      cruise_lines: Array.isArray(raw.cruise_lines) ? raw.cruise_lines : [],
      duration_options: Array.isArray(raw.duration_options)
        ? raw.duration_options.map(Number).filter((n) => Number.isFinite(n))
        : [],
      price_range: {
        min: Number(price.min) || 0,
        max: Number(price.max) || 0,
      },
    };
  }
}
