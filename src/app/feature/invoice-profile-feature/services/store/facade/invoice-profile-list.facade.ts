import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { extractInvoiceProfileErrorMessage } from '../../../utils/invoice-profile-api-error.util';
import { InvoiceProfileService } from '../../api/invoice-profile.service';
import { InvoiceProfileListStore } from '../state/invoice-profile-list.store';

@Injectable({
  providedIn: 'root',
})
export class InvoiceProfileListFacade {
  private readonly api = inject(InvoiceProfileService);
  private readonly store = inject(InvoiceProfileListStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly items = this.store.items;
  readonly pagination = this.store.pagination;
  readonly loading = this.store.loading;

  load(): void {
    this.store.setLoading(true);

    this.api
      .getInvoiceProfiles()
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setItems(response.data ?? []);
          this.store.setPagination(response.pagination ?? null);
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to load invoice profiles'),
          );
          this.store.setItems([]);
          this.store.setPagination(null);
        },
      });
  }

  setDefault(id: number | string, isDefault: boolean): void {
    this.store.setLoading(true);

    this.api
      .setInvoiceProfileDefault(id, isDefault)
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
            extractInvoiceProfileErrorMessage(err, 'Failed to update default invoice profile'),
          );
        },
      });
  }

  delete(id: number | string): void {
    this.store.setLoading(true);

    this.api
      .deleteInvoiceProfile(id)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('INVOICE_PROFILE_DELETED_SUCCESSFULLY') ||
              'Invoice profile deleted successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          this.load();
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to delete invoice profile'),
          );
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
