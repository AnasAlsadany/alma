import { Injectable, signal } from '@angular/core';
import { TrainOptionsData, TrainTravelersData } from '../models/train.model';

@Injectable({
  providedIn: 'root'
})
export class TrainOptionsState {
  readonly rawData = signal<TrainOptionsData | null>(null);
  readonly travelers = signal<TrainTravelersData[] | null>(null);
  readonly isLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  setData(data: TrainOptionsData | null): void {
    this.rawData.set(data);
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
    this.rawData.set(null);
    this.isLoading.set(false);
    this.error.set(null);
  }
}
