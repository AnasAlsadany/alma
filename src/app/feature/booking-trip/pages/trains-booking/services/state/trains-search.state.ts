import { effect, inject, Injectable, signal } from '@angular/core';
import { LocalStorageService } from '../../../flight-bookings/services/state/local-storage.service';
import { TrainSearchCriteria, TrainSearchFilters, TrainTrip } from '../models/train.model';

@Injectable({
  providedIn: 'root'
})
export class TrainsSearchState {
  private readonly storageService = inject(LocalStorageService);
  private readonly STORAGE_KEY = 'alma_train_search_criteria';
  private isInitializing = true;

  readonly criteria = signal<TrainSearchCriteria | null>(this.loadFromStorage());
  readonly filters = signal<TrainSearchFilters>({});
  readonly recommended = signal<TrainTrip[]>([]);
  readonly others = signal<TrainTrip[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.isInitializing = false;
    effect(() => {
      const criteria = this.criteria();
      if (!this.isInitializing) {
        this.saveToStorage(criteria);
      }
    });
  }

  private loadFromStorage(): TrainSearchCriteria | null {
    return this.storageService.get<TrainSearchCriteria>(this.STORAGE_KEY) ?? null;
  }

  private saveToStorage(criteria: TrainSearchCriteria | null): void {
    if (criteria === null) {
      this.storageService.remove(this.STORAGE_KEY);
    } else {
      this.storageService.set(this.STORAGE_KEY, criteria);
    }
  }

  setCriteria(criteria: TrainSearchCriteria): void {
    this.criteria.set(criteria);
  }

  setFilters(newFilters: TrainSearchFilters): void {
    this.filters.set({ ...newFilters });
  }

  resetFilters(): void {
    this.filters.set({});
  }

  setResults(recommended: TrainTrip[], others: TrainTrip[]): void {
    this.recommended.set(Array.isArray(recommended) ? recommended : []);
    this.others.set(Array.isArray(others) ? others : []);
    this.error.set(null);
  }

  setLoading(loading: boolean): void {
    this.isLoading.set(loading);
  }

  setError(error: string | null): void {
    this.error.set(error);
    this.isLoading.set(false);
  }

  reset(): void {
    this.criteria.set(null);
    this.filters.set({});
    this.recommended.set([]);
    this.others.set([]);
    this.isLoading.set(false);
    this.error.set(null);
  }
}
