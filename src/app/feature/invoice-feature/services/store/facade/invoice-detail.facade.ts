import { computed, inject, Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { from } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';
import { AuthService } from '../../../../Auth/auth.service';
import {
  handleInvoiceDownloadResponse,
  readInvoiceDownloadError,
} from '../../../utils/invoice-download-handler.util';
import { getInvoiceListRoute } from '../../../utils/invoice-role.util';
import { InvoiceService } from '../../api/invoice.service';
import type { InvoiceDetailApiResponse } from '../../models';
import { InvoiceDetailStore } from '../state/invoice-detail.store';

interface DownloadError {
  error?: { message?: string } | Blob;
  message?: string;
  headers?: { get(name: string): string | null };
}

@Injectable({
  providedIn: 'root',
})
export class InvoiceDetailFacade {
  private readonly api = inject(InvoiceService);
  private readonly store = inject(InvoiceDetailStore);
  private readonly auth = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  private readonly _invoiceId = signal<string | null>(null);

  readonly invoice = this.store.invoice;
  readonly loading = this.store.loading;
  readonly invoiceId = this._invoiceId.asReadonly();
  readonly invoiceListRoute = computed(() =>
    getInvoiceListRoute(this.auth.getCurrentUser()?.role),
  );
  readonly pageTitle = computed(() => {
    const id = this._invoiceId();
    return id ? `#${id}` : '';
  });

  loadById(id: number | string | null | undefined): void {
    this._invoiceId.set(id != null ? String(id) : null);

    if (id == null || id === '') {
      this.store.setInvoice(null);
      return;
    }

    this.store.setLoading(true);
    this.api
      .getInvoiceById(id)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response: InvoiceDetailApiResponse) => {
          this.store.setInvoice(response.data ?? null);
        },
        error: (err: { error?: { message?: string }; message?: string }) => {
          this.showErrorToast(
            err?.error?.message || err?.message || 'Failed to load invoice details',
          );
          this.store.setInvoice(null);
        },
      });
  }

  downloadCurrentInvoice(): void {
    this.downloadInvoice(this._invoiceId());
  }

  downloadInvoice(id: number | string | null | undefined): void {
    if (id == null || id === '') {
      return;
    }

    this.api
      .downloadInvoice(id)
      .pipe(switchMap((response) => from(handleInvoiceDownloadResponse(response, id))))
      .subscribe({
        next: (error) => {
          if (error) {
            this.showErrorToast(error);
          }
        },
        error: (err: DownloadError) => {
          this.reportDownloadError(err, 'Failed to download invoice');
        },
      });
  }

  reset(): void {
    this._invoiceId.set(null);
    this.store.reset();
  }

  private reportDownloadError(err: DownloadError, fallback: string): void {
    const body = err?.error;
    const contentType = (
      err?.headers?.get('content-type') ?? (body instanceof Blob ? body.type : '')
    ).toLowerCase();

    if (body instanceof Blob && contentType.includes('json')) {
      void readInvoiceDownloadError(body).then((message) => {
        this.showErrorToast(message || err?.message || fallback);
      });
      return;
    }

    const apiMessage = body && !(body instanceof Blob) ? body.message : undefined;
    this.showErrorToast(apiMessage || err?.message || fallback);
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
