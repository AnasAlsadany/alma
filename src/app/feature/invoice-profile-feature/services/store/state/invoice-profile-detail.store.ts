import { Injectable, signal } from '@angular/core';
import type { InvoiceProfile } from '../../models/invoice-profile-api.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceProfileDetailStore {
  private readonly _invoiceProfile = signal<InvoiceProfile | null>(null);
  private readonly _loading = signal(false);

  readonly invoiceProfile = this._invoiceProfile.asReadonly();
  readonly loading = this._loading.asReadonly();

  setInvoiceProfile(invoiceProfile: InvoiceProfile | null): void {
    this._invoiceProfile.set(invoiceProfile);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }
}
