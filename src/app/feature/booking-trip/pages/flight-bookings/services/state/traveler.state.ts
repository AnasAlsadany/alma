import { Injectable, signal, effect, inject } from '@angular/core';
import { TravelersValue } from '../../../../shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';
import { LocalStorageService } from './local-storage.service';
@Injectable({
    providedIn: 'root'
})
export class TravelerState {
    private readonly storageService = inject(LocalStorageService);
    private readonly STORAGE_KEY = 'alma_flight_booking_travelers';
    private isInitializing = true;
    readonly travelersCount = signal<TravelersValue | null>(this.loadFromStorage() || this.getDefaultTravelers());
    constructor() {
        this.isInitializing = false;
        effect(() => {
            const count = this.travelersCount();
            if (!this.isInitializing) {
                this.saveToStorage(count);
            }
        });
    }
    private getDefaultTravelers(): TravelersValue {
        return {
            rooms: 1,
            adults: 1,
            children: 0,
            infants: 0,
            travelClass: 'economy'
        };
    }
    private loadFromStorage(): TravelersValue | null {
        const stored = this.storageService.get<TravelersValue>(this.STORAGE_KEY);
        if (stored) {
            if (stored && typeof stored === 'object') {
                const result: TravelersValue = {
                    rooms: stored.rooms || 1,
                    adults: stored.adults || 0,
                    children: stored.children || 0,
                    infants: stored.infants || 0,
                    travelClass: stored.travelClass || 'economy'
                };
                if (result.adults > 0 || result.children > 0 || result.infants > 0) {
                    return result;
                }
            }
        }
        const migrated = this.storageService.migrateOldFormat<TravelersValue>(this.STORAGE_KEY);
        if (migrated) {
            if (migrated && typeof migrated === 'object') {
                const result: TravelersValue = {
                    rooms: migrated.rooms || 1,
                    adults: migrated.adults || 0,
                    children: migrated.children || 0,
                    infants: migrated.infants || 0,
                    travelClass: migrated.travelClass || 'economy'
                };
                if (result.adults > 0 || result.children > 0 || result.infants > 0) {
                    return result;
                }
            }
        }
        return null;
    }
    private saveToStorage(count: TravelersValue | null): void {
        if (count === null) {
            this.storageService.remove(this.STORAGE_KEY);
        }
        else {
            this.storageService.set(this.STORAGE_KEY, count);
        }
    }
    setTravelersCount(count: TravelersValue | null): void {
        this.travelersCount.set(count);
    }
    reset(): void {
        this.travelersCount.set(null);
    }
}
