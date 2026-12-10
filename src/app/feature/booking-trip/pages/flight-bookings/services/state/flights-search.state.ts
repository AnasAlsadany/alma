import { Injectable, signal, effect, inject } from '@angular/core';
import { FlightSearchCriteria, FlightSearchFilters, Flight } from '../models/flight-search.model';
import { LocalStorageService } from './local-storage.service';
@Injectable({
    providedIn: 'root'
})
export class FlightsSearchState {
    private readonly storageService = inject(LocalStorageService);
    private readonly STORAGE_KEY = 'alma_flight_search_criteria';
    private isInitializing = true;
    readonly criteria = signal<FlightSearchCriteria | null>(this.loadFromStorage());
    readonly filters = signal<FlightSearchFilters>({});
    readonly recommendedFlight = signal<Flight | null>(null);
    readonly otherFlights = signal<Flight[]>([]);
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
    private loadFromStorage(): FlightSearchCriteria | null {
        const stored = this.storageService.get<FlightSearchCriteria>(this.STORAGE_KEY);
        if (stored) {
            return stored;
        }
        return this.storageService.migrateOldFormat<FlightSearchCriteria>(this.STORAGE_KEY) ?? null;
    }
    private saveToStorage(criteria: FlightSearchCriteria | null): void {
        if (criteria === null) {
            this.storageService.remove(this.STORAGE_KEY);
        }
        else {
            this.storageService.set(this.STORAGE_KEY, criteria);
        }
    }
    setCriteria(criteria: FlightSearchCriteria): void {
        this.criteria.set(criteria);
    }
    setFilters(newFilters: Partial<FlightSearchFilters>): void {
        const current = this.filters();
        const updated: FlightSearchFilters = {};
        Object.keys(current).forEach(key => {
            const typedKey = key as keyof FlightSearchFilters;
            (updated as any)[typedKey] = current[typedKey];
        });
        Object.keys(newFilters).forEach(key => {
            const typedKey = key as keyof FlightSearchFilters;
            const value = newFilters[typedKey];
            if (value === null || value === undefined) {
                delete updated[typedKey];
            }
            else if (Array.isArray(value) && value.length === 0) {
                delete updated[typedKey];
            }
            else if (typeof value === 'string' && value === '') {
                delete updated[typedKey];
            }
            else {
                if (Array.isArray(value)) {
                    (updated as any)[typedKey] = [...value];
                }
                else {
                    (updated as any)[typedKey] = value;
                }
            }
        });
        this.filters.set(updated);
    }
    resetFilters(): void {
        this.filters.set({});
    }
    setResults(recommended: Flight | null, others: Flight[]): void {
        this.recommendedFlight.set(recommended);
        this.otherFlights.set(others);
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
        this.recommendedFlight.set(null);
        this.otherFlights.set([]);
        this.isLoading.set(false);
        this.error.set(null);
    }
}
