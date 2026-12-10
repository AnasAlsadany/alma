import { Injectable, signal } from '@angular/core';
import type { CostCenter } from '../../models/cost-center-api.model';

@Injectable({
  providedIn: 'root',
})
export class CostCenterDetailStore {
  private readonly _costCenter = signal<CostCenter | null>(null);
  private readonly _loading = signal(false);

  readonly costCenter = this._costCenter.asReadonly();
  readonly loading = this._loading.asReadonly();

  setCostCenter(value: CostCenter | null): void {
    this._costCenter.set(value);
  }

  setLoading(value: boolean): void {
    this._loading.set(value);
  }
}
