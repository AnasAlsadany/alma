import { Injectable, signal } from '@angular/core';
import type { CostCenterFormOptionsData } from '../../models/cost-center-api.model';

@Injectable({
  providedIn: 'root',
})
export class CostCenterFormStore {
  private readonly _formOptions = signal<CostCenterFormOptionsData | null>(null);
  private readonly _optionsLoading = signal(false);
  private readonly _saving = signal(false);

  readonly formOptions = this._formOptions.asReadonly();
  readonly optionsLoading = this._optionsLoading.asReadonly();
  readonly saving = this._saving.asReadonly();

  setFormOptions(value: CostCenterFormOptionsData | null): void {
    this._formOptions.set(value);
  }

  setOptionsLoading(value: boolean): void {
    this._optionsLoading.set(value);
  }

  setSaving(value: boolean): void {
    this._saving.set(value);
  }
}
