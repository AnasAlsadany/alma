import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { extractInvoiceProfileErrorMessage } from '../../../utils/invoice-profile-api-error.util';
import { InvoiceAddressService } from '../../api/invoice-address.service';
import { InvoiceAddressListStore } from '../state/invoice-address-list.store';

@Injectable({
  providedIn: 'root',
})
export class InvoiceAddressListFacade {
  private readonly api = inject(InvoiceAddressService);
  private readonly store = inject(InvoiceAddressListStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly items = this.store.items;
  readonly pagination = this.store.pagination;
  readonly loading = this.store.loading;
  readonly perPage = this.store.perPage;
  readonly page = this.store.page;

  load(): void {
    this.store.setLoading(true);

    this.api
      .getInvoiceAddresses({
        per_page: this.store.perPage(),
        page: undefined,
      })
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setItems(response.data ?? []);
          this.store.setPagination(response.pagination ?? null);
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to load invoice addresses'),
          );
          this.store.setItems([]);
          this.store.setPagination(null);
        },
      });
  }

  setDefault(id: number | string, isDefault: boolean): void {
    this.store.setLoading(true);

    this.api
      .setInvoiceAddressDefault(id, { is_default: isDefault })
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('DEFAULT_UPDATED_SUCCESSFULLY') ||
              'Default updated successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          this.load();
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to update default address'),
          );
        },
      });
  }

  delete(id: number | string): void {
    this.store.setLoading(true);

    this.api
      .deleteInvoiceAddress(id)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('ADDRESS_DELETED_SUCCESSFULLY') ||
              'Address deleted successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          this.load();
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to delete address'),
          );
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
