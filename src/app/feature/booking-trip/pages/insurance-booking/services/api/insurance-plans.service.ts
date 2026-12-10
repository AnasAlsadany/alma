import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  InsuranceApiEnvelope,
  InsuranceMetaData,
  InsuranceSearchData,
  InsuranceSearchFiltersData,
  InsuranceSearchFiltersRequest,
  SearchInsurancePlans,
} from '../models/insurance-search.models';
import {
  InsurancePlanDetails,
  InsurancePlanDetailsRequest,
} from '../models/insurance-plan.models';
import {
  InsuranceCheckoutContext,
  InsuranceCheckoutContextRequest,
  InsuranceFarePreview,
  InsuranceFarePreviewRequest,
} from '../models/insurance-fare.models';

@Injectable({
  providedIn: 'root',
})
export class InsurancePlansService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly apiBase = `${environment.API_URL}/api/insurance`;

  getMeta(): Observable<InsuranceMetaData> {
    return this.http
      .get<InsuranceApiEnvelope<InsuranceMetaData>>(`${this.apiBase}/meta`)
      .pipe(
        map((response) => this.unwrapMeta(response)),
        catchError((error) => this.errorHandler.handleError(error, 'insurance-meta')),
      );
  }

  getSearchFilters(
    request?: InsuranceSearchFiltersRequest,
  ): Observable<InsuranceSearchFiltersData> {
    const hasBody = !!request && Object.keys(request).length > 0;
    const request$ = hasBody
      ? this.http.post<InsuranceApiEnvelope<InsuranceSearchFiltersData>>(
          `${this.apiBase}/search/filters`,
          request,
        )
      : this.http.get<InsuranceApiEnvelope<InsuranceSearchFiltersData>>(
          `${this.apiBase}/search/filters`,
        );

    return request$.pipe(
      map((response) => response.data ?? (response as unknown as InsuranceSearchFiltersData)),
      catchError((error) => this.errorHandler.handleError(error, 'insurance-filters')),
    );
  }

  search(request: SearchInsurancePlans): Observable<InsuranceSearchData> {
    return this.http
      .post<InsuranceApiEnvelope<InsuranceSearchData>>(`${this.apiBase}/search`, request)
      .pipe(
        map((response) => response.data),
        catchError((error: HttpErrorResponse) => {
          // Aborted/unsubscribed request — skip toast; caller handles silently.
          if (error.status === 0) {
            return throwError(() => error);
          }
          return this.errorHandler.handleError(error, 'insurance-search');
        }),
      );
  }

  getPlanDetails(
    planId: number,
    request: InsurancePlanDetailsRequest,
  ): Observable<InsurancePlanDetails> {
    return this.http
      .post<InsuranceApiEnvelope<InsurancePlanDetails>>(
        `${this.apiBase}/plans/${planId}`,
        request,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'insurance-plan-details')),
      );
  }

  getFarePreview(request: InsuranceFarePreviewRequest): Observable<InsuranceFarePreview> {
    return this.http
      .post<InsuranceApiEnvelope<InsuranceFarePreview>>(
        `${this.apiBase}/fare-preview`,
        request,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'insurance-fare-preview')),
      );
  }

  getCheckoutContext(
    request: InsuranceCheckoutContextRequest,
  ): Observable<InsuranceCheckoutContext> {
    return this.http
      .post<InsuranceApiEnvelope<InsuranceCheckoutContext>>(
        `${this.apiBase}/checkout-context`,
        request,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'insurance-checkout-context')),
      );
  }

  private unwrapMeta(
    response: InsuranceApiEnvelope<InsuranceMetaData> | InsuranceMetaData,
  ): InsuranceMetaData {
    if ('data' in response && response.data) {
      const data = response.data;
      if (Array.isArray((data as InsuranceMetaData).locations)) {
        return data as InsuranceMetaData;
      }
    }
    const raw = response as unknown as {
      data?: { locations?: InsuranceMetaData['locations'] };
      locations?: InsuranceMetaData['locations'];
    };
    return {
      locations: raw.data?.locations ?? raw.locations ?? [],
    };
  }
}
