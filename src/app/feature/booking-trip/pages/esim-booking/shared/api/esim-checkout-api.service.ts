import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { ApiResponse } from '../models/esim-api.model';
import {
  EsimCheckoutContext,
  EsimCheckoutContextRequest,
  EsimFarePreview,
  EsimFarePreviewRequest,
  EsimGiftCardVerifyRequest,
  EsimGiftCardVerifyResult,
} from '../models/esim-checkout.model';
import { requireEsimApiData } from '../utils/esim-api-response.util';
import { normalizeEsimPaymentOptions } from '../utils/esim-payment.util';

@Injectable({
  providedIn: 'root',
})
export class EsimCheckoutApiService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/esim`;

  getFarePreview(
    request: EsimFarePreviewRequest,
  ): Observable<EsimFarePreview> {
    return this.http
      .post<ApiResponse<EsimFarePreview>>(
        `${this.baseUrl}/fare-preview`,
        this.buildFarePreviewBody(request),
      )
      .pipe(
        map((response) =>
          requireEsimApiData(
            response,
            'Invalid fare preview response from server.',
          ),
        ),
        catchError((error) =>
          this.errorHandler.handleError(
            error instanceof HttpErrorResponse
              ? error
              : new HttpErrorResponse({
                  status: 0,
                  error: {
                    message: 'Invalid fare preview response from server.',
                  },
                }),
            'esim-fare-preview',
          ),
        ),
      );
  }

  getCheckoutContext(
    request: EsimCheckoutContextRequest,
  ): Observable<EsimCheckoutContext> {
    return this.http
      .post<ApiResponse<EsimCheckoutContext>>(
        `${this.baseUrl}/checkout-context`,
        this.buildCheckoutContextBody(request),
      )
      .pipe(
        map((response) => {
          const data = response.data;
          if (!data) {
            return data;
          }
          return {
            ...data,
            payment_options:
              normalizeEsimPaymentOptions(data.payment_options) ?? [],
          };
        }),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-checkout-context'),
        ),
      );
  }

  verifyGiftCard(
    request: EsimGiftCardVerifyRequest,
  ): Observable<EsimGiftCardVerifyResult> {
    return this.http
      .post<ApiResponse<EsimGiftCardVerifyResult>>(
        `${this.baseUrl}/gift-cards/verify`,
        request,
      )
      .pipe(
        map((response) => response.data),
        catchError((error: HttpErrorResponse) => {
          const data = (
            error.error as ApiResponse<EsimGiftCardVerifyResult> | null
          )?.data;
          if (error.status === 422 && data) {
            return of(data);
          }
          return this.errorHandler.handleError(error, 'esim-gift-card-verify');
        }),
      );
  }

  private buildFarePreviewBody(
    request: EsimFarePreviewRequest,
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {
      booking_for: request.booking_for,
      esim_plan_id: request.esim_plan_id,
      travelers: request.travelers,
    };

    if (request.adults != null) {
      body['adults'] = request.adults;
    }

    if (request.children != null) {
      body['children'] = request.children;
    }

    if (request.trip_date) {
      body['trip_date'] = request.trip_date;
    }

    return body;
  }

  private buildCheckoutContextBody(
    request: EsimCheckoutContextRequest,
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {
      booking_for: request.booking_for,
      esim_plan_id: request.esim_plan_id,
    };

    if (request.traveler_id != null) {
      body['traveler_id'] = request.traveler_id;
    }

    if (request.trip_date) {
      body['trip_date'] = request.trip_date;
    }

    if (request.corporate_id != null) {
      body['corporate_id'] = request.corporate_id;
    }

    if (request.corporate_admin_id != null) {
      body['corporate_admin_id'] = request.corporate_admin_id;
    }

    return body;
  }
}
