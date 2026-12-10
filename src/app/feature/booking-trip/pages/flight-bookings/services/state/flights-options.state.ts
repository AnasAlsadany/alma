import { Injectable, signal } from '@angular/core';
import { FlightOptionsData, TravelersData } from '../models/flight-options.model';
@Injectable({
    providedIn: 'root'
})
export class FlightsOptionsState {
    readonly rawData = signal<FlightOptionsData | null>(null);
    readonly travelers = signal<TravelersData[] | null>(null);
    readonly isLoading = signal<boolean>(false);
    readonly error = signal<string | null>(null);
    setData(data: FlightOptionsData | null): void {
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
