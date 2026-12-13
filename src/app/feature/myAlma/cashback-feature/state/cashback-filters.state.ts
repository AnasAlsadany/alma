import { Injectable, signal } from '@angular/core';

import { CashbackAchievementFilters } from '../models/cashback.model';

@Injectable({
  providedIn: 'root',
})
export class CashbackFiltersState {
  private readonly achievementFilters = signal<CashbackAchievementFilters>({});

  readonly achievements = this.achievementFilters.asReadonly();

  setAchievementFilters(filters: CashbackAchievementFilters): void {
    this.achievementFilters.set({ ...filters });
  }
}
