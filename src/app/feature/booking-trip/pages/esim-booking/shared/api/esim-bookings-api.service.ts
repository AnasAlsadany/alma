import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { ApiResponse, Pagination } from '../models/esim-api.model';
import {
  EsimApproveBookingRequest,
  EsimBooking,
  EsimBookingCancelData,
  EsimBookingFulfillment,
  EsimBookingListResult,
  EsimBookingsParams,
  EsimCancelBookingRequest,
  EsimCreateBookingRequest,
  EsimPendingApprovalsParams,
  EsimRejectBookingRequest,
} from '../models/esim-bookings.model';
import { requireEsimApiData } from '../utils/esim-api-response.util';

@Injectable({
  providedIn: 'root',
})
export class EsimBookingsApiService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/esim`;

  getBookings(params?: EsimBookingsParams): Observable<EsimBookingListResult> {
    let httpParams = new HttpParams();
    if (params?.status) {
      httpParams = httpParams.set('status', params.status);
    }
    if (params?.per_page != null) {
      httpParams = httpParams.set('per_page', String(params.per_page));
    }

    return this.http
      .get<ApiResponse<EsimBooking[]>>(`${this.baseUrl}/bookings`, {
        params: httpParams,
      })
      .pipe(
        map((response) => ({
          bookings: response.data ?? [],
          pagination:
            response.pagination ??
            this.fallbackPagination(response.data ?? [], params?.per_page),
        })),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-bookings'),
        ),
      );
  }

  getPendingApprovals(
    params?: EsimPendingApprovalsParams,
  ): Observable<EsimBookingListResult> {
    let httpParams = new HttpParams();
    if (params?.per_page != null) {
      httpParams = httpParams.set('per_page', String(params.per_page));
    }

    return this.http
      .get<ApiResponse<EsimBooking[]>>(
        `${this.baseUrl}/bookings/pending-approvals`,
        { params: httpParams },
      )
      .pipe(
        map((response) => ({
          bookings: response.data ?? [],
          pagination:
            response.pagination ??
            this.fallbackPagination(response.data ?? [], params?.per_page),
        })),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-pending-approvals'),
        ),
      );
  }

  createBooking(request: EsimCreateBookingRequest): Observable<EsimBooking> {
    return this.http
      .post<ApiResponse<EsimBooking>>(
        `${this.baseUrl}/bookings`,
        this.buildCreateBody(request),
      )
      .pipe(
        map((response) =>
          requireEsimApiData(
            response,
            'Invalid booking response from server.',
          ),
        ),
        catchError((error) =>
          this.errorHandler.handleError(
            error instanceof HttpErrorResponse
              ? error
              : new HttpErrorResponse({
                  status: 0,
                  error: { message: 'Invalid booking response from server.' },
                }),
            'esim-create-booking',
          ),
        ),
      );
  }

  getBooking(id: number): Observable<EsimBooking> {
    return this.http
      .get<ApiResponse<EsimBooking>>(`${this.baseUrl}/bookings/${id}`)
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-booking-details'),
        ),
      );
  }

  confirmBooking(id: number): Observable<EsimBooking> {
    return this.http
      .post<ApiResponse<EsimBooking>>(
        `${this.baseUrl}/bookings/${id}/confirm`,
        null,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-confirm-booking'),
        ),
      );
  }

  approveBooking(
    id: number,
    request?: EsimApproveBookingRequest,
  ): Observable<EsimBooking> {
    const body: Record<string, unknown> = {};
    if (request?.notes) {
      body['notes'] = request.notes;
    }

    return this.http
      .post<ApiResponse<EsimBooking>>(
        `${this.baseUrl}/bookings/${id}/approve`,
        body,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-approve-booking'),
        ),
      );
  }

  rejectBooking(
    id: number,
    request: EsimRejectBookingRequest,
  ): Observable<EsimBooking> {
    return this.http
      .post<ApiResponse<EsimBooking>>(
        `${this.baseUrl}/bookings/${id}/reject`,
        request,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-reject-booking'),
        ),
      );
  }

  cancelBooking(
    id: number,
    request?: EsimCancelBookingRequest,
  ): Observable<EsimBookingCancelData> {
    const body: Record<string, unknown> = {};
    if (request?.reason) {
      body['reason'] = request.reason;
    }

    return this.http
      .post<ApiResponse<EsimBookingCancelData>>(
        `${this.baseUrl}/bookings/${id}/cancel`,
        body,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-cancel-booking'),
        ),
      );
  }

  getFulfillment(id: number): Observable<EsimBookingFulfillment | null> {
    return this.http
      .get<ApiResponse<EsimBookingFulfillment>>(
        `${this.baseUrl}/bookings/${id}/fulfillment`,
      )
      .pipe(
        map((response) => response.data),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return of(null);
          }
          return this.errorHandler.handleError(error, 'esim-fulfillment');
        }),
      );
  }

  private buildCreateBody(
    request: EsimCreateBookingRequest,
  ): Record<string, unknown> {
    const body: Record<string, unknown> = {
      booking_for: request.booking_for,
      esim_plan_id: request.esim_plan_id,
      travelers: request.travelers,
    };

    if (request.traveler_id != null) {
      body['traveler_id'] = request.traveler_id;
    }

    if (request.corporate_admin_id != null) {
      body['corporate_admin_id'] = request.corporate_admin_id;
    }

    if (request.trip_name) {
      body['trip_name'] = request.trip_name;
    }

    if (request.trip_date) {
      body['trip_date'] = request.trip_date;
    }

    if (request.booking_status) {
      body['booking_status'] = request.booking_status;
    }

    if (request.adults != null) {
      body['adults'] = request.adults;
    }

    if (request.children != null) {
      body['children'] = request.children;
    }

    if (request.payment_method) {
      body['payment_method'] = request.payment_method;
    }

    if (request.tr_number) {
      body['tr_number'] = request.tr_number;
    }

    if (request.special_requests) {
      body['special_requests'] = request.special_requests;
    }

    if (request.billing_entity) {
      body['billing_entity'] = request.billing_entity;
    }

    if (request.is_offline != null) {
      body['is_offline'] = request.is_offline;
    }

    if (request.offline_meta) {
      body['offline_meta'] = request.offline_meta;
    }

    return body;
  }

  private fallbackPagination(
    bookings: EsimBooking[],
    perPage?: number,
  ): Pagination {
    const total = bookings.length;
    return {
      total,
      per_page: perPage ?? total,
      current_page: 1,
      last_page: 1,
      from: total > 0 ? 1 : null,
      to: total > 0 ? total : null,
    };
  }
}
