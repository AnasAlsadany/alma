import { HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import {
  catchError,
  from,
  map,
  Observable,
  of,
  switchMap,
  throwError,
} from 'rxjs';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { InvoiceService } from 'src/app/feature/invoice-feature/services/api/invoice.service';
import { processInvoiceBlobDownload } from 'src/app/feature/invoice-feature/utils/invoice-download-handler.util';
import { getInvoiceViewRoute } from 'src/app/feature/invoice-feature/utils/invoice-role.util';
import { BookingDetailsService } from './booking-details.service';

export interface BookingInvoiceDownloadParams {
  tripId: string | number;
  invoiceId?: string | number | null;
  serviceType?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class BookingInvoiceDownloadService {
  private readonly bookingDetailsService = inject(BookingDetailsService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  download(params: BookingInvoiceDownloadParams): Observable<boolean> {
    const serviceType = params.serviceType?.trim();
    if (!params.tripId || !serviceType) {
      this.showError(this.translate.instant('NO_INVOICE_DETAIL_FOUND'));
      return of(false);
    }

    return this.downloadWithStrategies(params).pipe(
      switchMap((result) =>
        from(processInvoiceBlobDownload(result.response, result.invoiceId)).pipe(
          map((error) => {
            if (error) {
              throw new Error(error);
            }
            return true;
          }),
        ),
      ),
      catchError((err: { message?: string; error?: { message?: string } }) => {
        const message =
          err?.error?.message || err?.message || this.translate.instant('NO_INVOICE_DETAIL_FOUND');
        this.showError(message);
        return this.openInvoiceView(params).pipe(map(() => false));
      }),
    );
  }

  private downloadWithStrategies(
    params: BookingInvoiceDownloadParams,
  ): Observable<{ response: HttpResponse<Blob>; invoiceId: string | number }> {
    const serviceType = params.serviceType!.trim();
    const tripId = params.tripId;

    const bookingDownload = this.bookingDetailsService
      .downloadInvoice(tripId, serviceType)
      .pipe(map((response) => ({ response, invoiceId: tripId })));

    return bookingDownload.pipe(
      catchError(() =>
        this.resolveInvoiceId(params).pipe(
          switchMap((invoiceId) => {
            if (invoiceId == null || invoiceId === '') {
              return throwError(() => new Error('INVOICE_NOT_FOUND'));
            }

            return this.invoiceService.downloadInvoice(invoiceId).pipe(
              map((response) => ({ response, invoiceId })),
            );
          }),
        ),
      ),
    );
  }

  private resolveInvoiceId(
    params: BookingInvoiceDownloadParams,
  ): Observable<string | number | null> {
    if (params.invoiceId != null && params.invoiceId !== '') {
      return of(params.invoiceId);
    }

    const tripId = String(params.tripId);
    const bookingId = Number(tripId);
    const serviceType = params.serviceType?.trim();

    return this.invoiceService
      .getInvoices({
        page: 1,
        per_page: 25,
        booking_id: Number.isNaN(bookingId) ? undefined : bookingId,
        search: tripId,
        service_type: serviceType || undefined,
      })
      .pipe(
        map((response) => {
          const invoices = response.data ?? [];
          const exactMatch = invoices.find(
            (invoice) =>
              invoice.booking_id === bookingId ||
              String(invoice.id) === tripId ||
              invoice.confirmation_number === tripId,
          );
          return exactMatch?.id ?? invoices[0]?.id ?? null;
        }),
        catchError(() => of(null)),
      );
  }

  private openInvoiceView(params: BookingInvoiceDownloadParams): Observable<void> {
    return this.resolveInvoiceId(params).pipe(
      map((invoiceId) => {
        const targetId = invoiceId ?? params.tripId;
        const route = getInvoiceViewRoute(this.authService.getCurrentUser()?.role, targetId);
        const url = this.router.serializeUrl(this.router.createUrlTree(route));
        window.open(url, '_blank');
      }),
      catchError(() => {
        const route = getInvoiceViewRoute(this.authService.getCurrentUser()?.role, params.tripId);
        const url = this.router.serializeUrl(this.router.createUrlTree(route));
        window.open(url, '_blank');
        return of(void 0);
      }),
    );
  }

  private showError(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
