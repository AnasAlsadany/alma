import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { ApiResponse, Pagination } from '../models/esim-api.model';
import { EsimSearchData, EsimSearchRequest, EsimSearchResult } from '../models/esim-search.model';

@Injectable({
  providedIn: 'root',
})
export class EsimSearchApiService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/esim`;

  search(request: EsimSearchRequest): Observable<EsimSearchResult> {
    return this.http
      .post<ApiResponse<EsimSearchData>>(
        `${this.baseUrl}/search`,
        this.buildSearchBody(request),
      )
      .pipe(
        map((response) => ({
          destination: response.data.destination,
          groups: response.data.groups ?? {},
          pagination:
            response.data.pagination ??
            response.pagination ??
            this.fallbackPagination(response.data, request),
        })),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-search'),
        ),
      );
  }

  private buildSearchBody(
    request: EsimSearchRequest,
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {
      booking_for: request.booking_for,
      travelers: request.travelers,
    };

    if (request.destination_id != null) {
      body['destination_id'] = request.destination_id;
    } else if (request.location_id != null) {
      body['location_id'] = request.location_id;
    }

    if (request.coverage_type) {
      body['coverage_type'] = request.coverage_type;
    }

    if (request.trip_date) {
      body['trip_date'] = request.trip_date;
    }

    if (request.page != null) {
      body['page'] = request.page;
    }

    if (request.per_page != null) {
      body['per_page'] = request.per_page;
    }

    return body;
  }

  private fallbackPagination(
    data: EsimSearchData,
    request: EsimSearchRequest,
  ): Pagination {
    const total = Object.values(data.groups ?? {}).reduce(
      (count, products) => count + (products?.length ?? 0),
      0,
    );
    return {
      total,
      per_page: request.per_page ?? total,
      current_page: request.page ?? 1,
      last_page: 1,
      from: total > 0 ? 1 : null,
      to: total > 0 ? total : null,
    };
  }
}
