import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { extractInvoiceProfileErrorMessage } from '../../../utils/invoice-profile-api-error.util';
import { InvoiceProfileService } from '../../api/invoice-profile.service';
import { InvoiceProfileDetailStore } from '../state/invoice-profile-detail.store';

@Injectable({
  providedIn: 'root',
})
export class InvoiceProfileDetailFacade {
  private readonly api = inject(InvoiceProfileService);
  private readonly store = inject(InvoiceProfileDetailStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly invoiceProfile = this.store.invoiceProfile;
  readonly loading = this.store.loading;

  loadById(id: string | null): void {
    if (!id) {
      this.showErrorToast('Invoice profile not found');
      this.store.setInvoiceProfile(null);
      return;
    }

    this.store.setLoading(true);
    this.store.setInvoiceProfile(null);

    this.api
      .getInvoiceProfileById(id)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setInvoiceProfile(response.data ?? null);
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to load invoice profile'),
          );
          this.store.setInvoiceProfile(null);
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
