import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import type { InvoiceAddressPayload } from '../../models/invoice-profile-api.model';
import { extractInvoiceProfileErrorMessage } from '../../../utils/invoice-profile-api-error.util';
import { CountryService } from '../../api/country.service';
import { InvoiceAddressService } from '../../api/invoice-address.service';
import { InvoiceAddressFormStore } from '../state/invoice-address-form.store';

@Injectable({
  providedIn: 'root',
})
export class InvoiceAddressFormFacade {
  private readonly api = inject(InvoiceAddressService);
  private readonly countryApi = inject(CountryService);
  private readonly store = inject(InvoiceAddressFormStore);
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

  create(payload: InvoiceAddressPayload, onSuccess: () => void): void {
    this.store.setSaving(true);

    this.api
      .createInvoiceAddress(payload)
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
            extractInvoiceProfileErrorMessage(err, 'Failed to create address'),
          );
        },
      });
  }

  update(id: number | string, payload: InvoiceAddressPayload, onSuccess: () => void): void {
    this.store.setSaving(true);

    this.api
      .updateInvoiceAddress(id, payload)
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
            extractInvoiceProfileErrorMessage(err, 'Failed to update address'),
          );
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
