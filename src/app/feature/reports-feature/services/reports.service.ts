import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ErrorHandlerService } from 'src/app/core/services/error-handler.service';
import type {
  ApiResponse,
  ReportsExportPayload,
  ReportsFiltersData,
  ReportsListData,
  ReportsListParams,
} from '../models/reports-api.model';

@Injectable({
  providedIn: 'root',
})
export class ReportsService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/reports`;

  getFilters(): Observable<ApiResponse<ReportsFiltersData>> {
    return this.http
      .get<ApiResponse<ReportsFiltersData>>(`${this.baseUrl}/filters`)
      .pipe(catchError((error: HttpErrorResponse) => this.handle(error, 'reports-filters')));
  }

  getReports(params: ReportsListParams = {}): Observable<ApiResponse<ReportsListData>> {
    return this.http
      .get<ApiResponse<ReportsListData>>(this.baseUrl, { params: this.toHttpParams(params) })
      .pipe(catchError((error: HttpErrorResponse) => this.handle(error, 'reports-list')));
  }

  exportReports(payload: ReportsExportPayload): Observable<Blob> {
    return this.http
      .post(`${this.baseUrl}/export`, payload, { responseType: 'blob' })
      .pipe(catchError((error: HttpErrorResponse) => this.handle(error, 'reports-export')));
  }

  private toHttpParams(params: ReportsListParams): HttpParams {
    const { services, ...rest } = params;
    let httpParams = new HttpParams();

    for (const [key, value] of Object.entries(rest)) {
      const normalized = typeof value === 'string' ? value.trim() : value;
      if (normalized == null || normalized === '') {
        continue;
      }
      httpParams = httpParams.set(key, String(normalized));
    }

    for (const service of services ?? []) {
      httpParams = httpParams.append('services[]', service);
    }

    return httpParams;
  }

  private handle(error: HttpErrorResponse, context: string): Observable<never> {
    return this.errorHandler.handleError(error, context);
  }
}
