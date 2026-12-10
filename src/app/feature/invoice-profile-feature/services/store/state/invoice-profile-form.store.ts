import { Injectable, signal } from '@angular/core';
import type { Country } from '../../models/invoice-profile-api.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceProfileFormStore {
  private readonly _countries = signal<Country[]>([]);
  private readonly _countriesLoading = signal(false);
  private readonly _saving = signal(false);

  readonly countries = this._countries.asReadonly();
  readonly countriesLoading = this._countriesLoading.asReadonly();
  readonly saving = this._saving.asReadonly();

  setCountries(countries: Country[]): void {
    this._countries.set(countries);
  }

  setCountriesLoading(loading: boolean): void {
    this._countriesLoading.set(loading);
  }

  setSaving(saving: boolean): void {
    this._saving.set(saving);
  }
}
