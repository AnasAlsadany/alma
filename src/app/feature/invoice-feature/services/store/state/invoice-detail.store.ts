import { Injectable, signal } from '@angular/core';
import type { InvoiceDetail } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class InvoiceDetailStore {
  private readonly _invoice = signal<InvoiceDetail | null>(null);
  private readonly _loading = signal(false);

  readonly invoice = this._invoice.asReadonly();
  readonly loading = this._loading.asReadonly();

  setInvoice(invoice: InvoiceDetail | null): void {
    this._invoice.set(invoice);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  reset(): void {
    this._invoice.set(null);
    this._loading.set(false);
  }
}
