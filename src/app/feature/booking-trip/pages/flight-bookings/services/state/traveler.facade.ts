import { Injectable, inject, computed } from '@angular/core';
import { TravelerState } from './traveler.state';
import { TravelersValue } from '../../../../shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';
@Injectable({
    providedIn: 'root'
})
export class TravelerFacade {
    private readonly state = inject(TravelerState);
    readonly travelersCount = this.state.travelersCount.asReadonly();
    readonly totalTravelers = computed(() => {
        const count = this.travelersCount();
        if (!count)
            return 0;
        return count.adults + count.children + count.infants;
    });
    readonly adultsCount = computed(() => {
        return this.travelersCount()?.adults || 0;
    });
    readonly childrenCount = computed(() => {
        return this.travelersCount()?.children || 0;
    });
    readonly infantsCount = computed(() => {
        return this.travelersCount()?.infants || 0;
    });
    setTravelersCount(count: TravelersValue | null): void {
        this.state.setTravelersCount(count);
    }
    reset(): void {
        this.state.reset();
    }
}
