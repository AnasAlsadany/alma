import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  SavingCriteria,
  SavingCriteriaPayload,
  ShortHaulMaxHoursPayload,
} from '../models/policy-saving-criteria';
import { PolicySavingCriteriaStore } from './policy-saving-criteria.store';

@Injectable({
  providedIn: 'root',
})
export class PolicySavingCriteriaFacade {
  private readonly store = inject(PolicySavingCriteriaStore);

  readonly savingCriteria = this.store.savingCriteria;
  readonly error = this.store.error;
  readonly loading = this.store.loading;

  loadSavingCriteria(): void {
    this.store.loadSavingCriteria();
  }

  update(payload: SavingCriteriaPayload): Observable<SavingCriteria | null> {
    return this.store.update(payload);
  }

  updateShortHaulMaxHours(payload: ShortHaulMaxHoursPayload): Observable<SavingCriteria | null> {
    return this.store.updateShortHaulMaxHours(payload);
  }
}

export type { SavingCriteria, SavingCriteriaPayload, ShortHaulMaxHoursPayload };
