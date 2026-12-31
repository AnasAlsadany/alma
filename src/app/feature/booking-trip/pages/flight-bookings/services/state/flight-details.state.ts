import { Injectable, signal, effect, inject } from '@angular/core';
import { FlightDetails } from '../models/flight-details.model';
import { SessionStorageService } from './session-storage.service';
@Injectable({
    providedIn: 'root'
})
export class FlightDetailsState {
    private readonly storageService = inject(SessionStorageService);
    private readonly STORAGE_KEY = 'alma_flight_selected_id';
    private isInitializing = true;
    readonly isLoading = signal<boolean>(false);
    readonly error = signal<string | null>(null);
    readonly flightDetails = signal<FlightDetails | null>(null);
    readonly flightDetailsCache = signal<Map<number, FlightDetails>>(new Map());
    readonly selectedFlightId = signal<number | null>(this.loadSelectedFlightId());
    constructor() {
        this.isInitializing = false;
        effect(() => {
            if (!this.isInitializing) {
                this.saveSelectedFlightId();
            }
        });
    }
    private loadSelectedFlightId(): number | null {
        const stored = this.storageService.get<number>(this.STORAGE_KEY);
        if (stored !== null && stored !== undefined) {
            return stored;
        }
        return this.storageService.migrateOldFormat<number>(this.STORAGE_KEY) ?? null;
    }
    private saveSelectedFlightId(): void {
        const flightId = this.selectedFlightId();
        if (flightId === null) {
            this.storageService.remove(this.STORAGE_KEY);
        }
        else {
            this.storageService.set(this.STORAGE_KEY, flightId);
        }
    }
    readonly loadingFlightIds = signal<Set<number>>(new Set());
    setLoading(loading: boolean): void {
        this.isLoading.set(loading);
    }
    setError(error: string | null): void {
        this.error.set(error);
    }
    setFlightDetails(details: FlightDetails | null): void {
        this.flightDetails.set(details);
    }
    addToCache(flightId: number, details: FlightDetails): void {
        const cache = new Map(this.flightDetailsCache());
        cache.set(flightId, details);
        this.flightDetailsCache.set(cache);
    }
    getFromCache(flightId: number): FlightDetails | null {
        return this.flightDetailsCache().get(flightId) || null;
    }
    clearCache(): void {
        this.flightDetailsCache.set(new Map());
    }
    setSelectedFlightId(flightId: number | null): void {
        this.selectedFlightId.set(flightId);
    }
    addLoadingFlightId(flightId: number): void {
        const loading = new Set(this.loadingFlightIds());
        loading.add(flightId);
        this.loadingFlightIds.set(loading);
    }
    removeLoadingFlightId(flightId: number): void {
        const loading = new Set(this.loadingFlightIds());
        loading.delete(flightId);
        this.loadingFlightIds.set(loading);
    }
    isLoadingFlightId(flightId: number): boolean {
        return this.loadingFlightIds().has(flightId);
    }
    reset(): void {
        this.isLoading.set(false);
        this.error.set(null);
        this.flightDetails.set(null);
        this.flightDetailsCache.set(new Map());
        this.selectedFlightId.set(null);
        this.loadingFlightIds.set(new Set());
    }
    clearStorage(): void {
        this.storageService.remove(this.STORAGE_KEY);
        this.reset();
    }
}
