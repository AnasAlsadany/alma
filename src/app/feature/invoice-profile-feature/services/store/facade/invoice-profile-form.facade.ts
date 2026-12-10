import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import type { InvoiceProfileFormValue } from '../../models/invoice-profile.model';
import { buildInvoiceProfileFormData } from '../../../utils/invoice-profile-form-data.util';
import { extractInvoiceProfileErrorMessage } from '../../../utils/invoice-profile-api-error.util';
import { CountryService } from '../../api/country.service';
import { InvoiceProfileService } from '../../api/invoice-profile.service';
import { InvoiceProfileFormStore } from '../state/invoice-profile-form.store';

@Injectable({
  providedIn: 'root',
})
export class InvoiceProfileFormFacade {
  private readonly api = inject(InvoiceProfileService);
  private readonly countryApi = inject(CountryService);
  private readonly store = inject(InvoiceProfileFormStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly countries = this.store.countries;
  readonly countriesLoading = this.store.countriesLoading;
  readonly saving = this.store.saving;

  loadCountries(): void {
    this.store.setCountriesLoading(true);

    this.countryApi
      .getCountries()
      .pipe(finalize(() => this.store.setCountriesLoading(false)))
      .subscribe({
        next: (countries) => {
          this.store.setCountries(countries);
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to load countries'),
          );
          this.store.setCountries([]);
        },
      });
  }

  create(value: InvoiceProfileFormValue, onSuccess: () => void): void {
    this.store.setSaving(true);

    this.api
      .createInvoiceProfile(buildInvoiceProfileFormData(value, 'create'))
      .pipe(finalize(() => this.store.setSaving(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('SAVE') || 'Saved successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          onSuccess();
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to create invoice profile'),
          );
        },
      });
  }

  update(id: number | string, value: InvoiceProfileFormValue, onSuccess: () => void): void {
    this.store.setSaving(true);

    this.api
      .updateInvoiceProfile(id, buildInvoiceProfileFormData(value, 'update'))
      .pipe(finalize(() => this.store.setSaving(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('UPDATE') || 'Updated successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          onSuccess();
        },
        error: (err) => {
          this.showErrorToast(
            extractInvoiceProfileErrorMessage(err, 'Failed to update invoice profile'),
          );
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
