import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, from, map, shareReplay, switchMap, throwError } from 'rxjs';
import {
  GROUND_SERVICES_API_URL,
  GroundServiceDetailsResponse,
  GroundServiceFilters,
  GroundServiceInvoice,
  GroundServiceListQuery,
  GroundServiceListResponse,
  GroundServiceListResult,
  GroundServiceListRow,
  GroundServiceName,
} from './model';
import type { CabGroundDetails } from './model/cab-ground-details.model';
import type { HotelGroundDetails } from './model/hotel-ground-details.model';
import type { TrainGroundDetails } from './model/train-ground-details.model';
import type { CruiseGroundDetails } from './model/cruise-ground-details.model';
import type { EsimGroundDetails } from './model/esim-ground-details.model';
import type { ExcursionGroundDetails } from './model/excursion-ground-details.model';
import type { InsuranceGroundDetails } from './model/insurance-ground-details.model';
import type { HolidayGroundDetails } from './model/holiday-ground-details.model';
import type { VisaGroundDetails } from './model/visa-ground-details.model';

const JSON_HEADERS = new HttpHeaders({ Accept: 'application/json' });

@Injectable({ providedIn: 'root' })
export class GroundServicesApiService {
  private readonly http = inject(HttpClient);
  private filtersRequest$?: Observable<GroundServiceFilters>;

  getFilters(): Observable<GroundServiceFilters> {
    if (!this.filtersRequest$) {
      this.filtersRequest$ = this.http
        .get<{ success: boolean; data: GroundServiceFilters }>(
          `${GROUND_SERVICES_API_URL}/ground-services/filters`,
          { headers: JSON_HEADERS },
        )
        .pipe(
          map((response) => response?.data ?? {}),
          shareReplay({ bufferSize: 1, refCount: false }),
          catchError((error: unknown) => {
            this.filtersRequest$ = undefined;
            return throwError(() => error);
          }),
        );
    }
    return this.filtersRequest$;
  }

  getBookings<T extends { trip_id: string } = GroundServiceListRow>(
    service: GroundServiceName,
    query: GroundServiceListQuery,
  ): Observable<{ rows: T[]; meta: GroundServiceListResult['meta'] }> {
    return this.http
      .get<GroundServiceListResponse<T>>(
        `${GROUND_SERVICES_API_URL}/ground-services/${service}/bookings`,
        {
          headers: JSON_HEADERS,
          params: this.toParams(query),
        },
      )
      .pipe(
        map((response) => ({
          rows: Array.isArray(response?.data) ? response.data : [],
          meta: response?.meta ?? {
            current_page: query.page ?? 1,
            last_page: 1,
            per_page: query.per_page ?? 10,
            total: Array.isArray(response?.data) ? response.data.length : 0,
          },
        })),
      );
  }

  getHotelBookingDetails(tripId: string): Observable<HotelGroundDetails | null> {
    return this.getBookingDetails<HotelGroundDetails>('hotel', tripId);
  }

  getCabBookingDetails(tripId: string): Observable<CabGroundDetails | null> {
    return this.getBookingDetails<CabGroundDetails>('cab', tripId);
  }

  getTrainBookingDetails(tripId: string): Observable<TrainGroundDetails | null> {
    return this.getBookingDetails<TrainGroundDetails>('train', tripId);
  }

  getCruiseBookingDetails(tripId: string): Observable<CruiseGroundDetails | null> {
    return this.getBookingDetails<CruiseGroundDetails>('cruise', tripId);
  }

  getEsimBookingDetails(tripId: string): Observable<EsimGroundDetails | null> {
    return this.getBookingDetails<EsimGroundDetails>('esim', tripId);
  }

  getExcursionBookingDetails(tripId: string): Observable<ExcursionGroundDetails | null> {
    return this.getBookingDetails<ExcursionGroundDetails>('excursion', tripId);
  }

  getInsuranceBookingDetails(tripId: string): Observable<InsuranceGroundDetails | null> {
    return this.getBookingDetails<InsuranceGroundDetails>('insurance', tripId);
  }

  getHolidayBookingDetails(tripId: string): Observable<HolidayGroundDetails | null> {
    return this.getBookingDetails<HolidayGroundDetails>('holiday_packages', tripId);
  }

  getVisaBookingDetails(tripId: string): Observable<VisaGroundDetails | null> {
    return this.getBookingDetails<VisaGroundDetails>('visa', tripId);
  }

  private getBookingDetails<T>(service: GroundServiceName, tripId: string): Observable<T | null> {
    return this.http
      .get<GroundServiceDetailsResponse<T>>(
        `${GROUND_SERVICES_API_URL}/ground-services/${service}/bookings/${encodeURIComponent(tripId)}`,
        { headers: JSON_HEADERS },
      )
      .pipe(map((response) => response?.data ?? null));
  }

  downloadInvoice(invoice: GroundServiceInvoice | null | undefined): Observable<void> {
    if (!invoice?.download_url) {
      return throwError(() => new Error('No invoice is available'));
    }

    return this.http
      .get(this.resolveDownloadUrl(invoice.download_url), {
        headers: JSON_HEADERS,
        responseType: 'blob',
        observe: 'response',
      })
      .pipe(
        map((response) => {
          const blob = response.body;
          if (!blob) {
            throw new Error('Invoice not found');
          }
          const objectUrl = URL.createObjectURL(blob);
          const anchor = Object.assign(document.createElement('a'), {
            href: objectUrl,
            download: `invoice-${invoice.id}.pdf`,
          });
          anchor.click();
          URL.revokeObjectURL(objectUrl);
        }),
        catchError((error: unknown) =>
          from(this.invoiceErrorMessage(error)).pipe(
            switchMap((message) => throwError(() => new Error(message))),
          ),
        ),
      );
  }

  private toParams(query: GroundServiceListQuery): HttpParams {
    let params = new HttpParams();
    const entries = Object.entries(query) as [keyof GroundServiceListQuery, unknown][];
    for (const [key, value] of entries) {
      if (value === undefined || value === null || value === '') {
        continue;
      }
      params = params.set(key, String(value));
    }
    return params;
  }

  private resolveDownloadUrl(downloadUrl: string): string {
    if (/^https?:\/\//i.test(downloadUrl)) {
      return downloadUrl;
    }
    const origin = GROUND_SERVICES_API_URL.replace(/\/api\/?$/, '');
    if (downloadUrl.startsWith('/')) {
      return `${origin}${downloadUrl}`;
    }
    return `${GROUND_SERVICES_API_URL}/${downloadUrl.replace(/^\//, '')}`;
  }

  private async invoiceErrorMessage(error: unknown): Promise<string> {
    if (error instanceof Error && !(error instanceof HttpErrorResponse) && error.message) {
      return error.message;
    }
    if (!(error instanceof HttpErrorResponse)) {
      return 'Invoice not found';
    }
    const payload = await this.readErrorBody(error.error);
    if (error.status === 404 || payload?.message === 'Invoice not found') {
      return 'Invoice not found';
    }
    if (typeof payload?.message === 'string' && payload.message) {
      return payload.message;
    }
    return 'Invoice not found';
  }

  private async readErrorBody(body: unknown): Promise<{ message?: string } | null> {
    if (!body) {
      return null;
    }
    if (body instanceof Blob) {
      try {
        const parsed = JSON.parse(await body.text()) as { message?: string };
        return parsed;
      } catch {
        return null;
      }
    }
    if (typeof body === 'object') {
      return body as { message?: string };
    }
    return null;
  }
}

export function groundServiceErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return error instanceof Error && error.message ? error.message : fallback;
  }
  if (error.status === 404) {
    return 'Booking not found';
  }
  const body = error.error as { message?: string; errors?: Record<string, string[]> } | null;
  if (error.status === 422 && body?.errors) {
    const first = Object.values(body.errors)[0];
    if (Array.isArray(first) && first[0]) {
      return String(first[0]);
    }
  }
  if (typeof body?.message === 'string' && body.message) {
    return body.message;
  }
  return fallback;
}

export function toApiDate(date: Date | null): string | undefined {
  if (!date) {
    return undefined;
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeFilterValue(
  event: string | number | (string | number)[] | null | undefined,
): string {
  if (event == null) {
    return '';
  }
  if (Array.isArray(event)) {
    return event
      .map((value) => String(value))
      .filter((value) => value && value !== 'all')
      .join(',');
  }
  const value = String(event);
  return value === 'all' ? '' : value;
}

export const SEARCH_DEBOUNCE_MS = 500;

export function clampPerPage(value: number): number {
  if (!Number.isFinite(value)) {
    return 10;
  }
  return Math.min(100, Math.max(1, Math.round(value)));
}
