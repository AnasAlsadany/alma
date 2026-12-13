import { Injectable, signal } from '@angular/core';

import { CashbackAchievementFilters } from '../models/cashback.model';

/**
 * Holds the achievement filters the user currently has applied, so the list
 * shell can export exactly the view that is on screen.
 */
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
