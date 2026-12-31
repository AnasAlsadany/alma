import { Injectable, inject, computed } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { FlightDetailsService } from '../api/flight-details.service';
import { FlightDetailsState } from './flight-details.state';
import { FlightDetails, TravelerPreference } from '../models/flight-details.model';
import { EmployeePreferencesPayload } from '../../../../../corporate/models/employee-preferences.model';
import { FlightsSearchFacade } from './flights-search.facade';
import { BookingStateService } from './booking.state';
import { FlightSearchRequest, FlightSearchTraveler } from '../models/flight-search.model';
import { resolveFlightRequiresApproval } from '../../utils/helpers/flight-policy.util';
import { normalizeFlightDetailsFromApi } from '../../utils/mappers/flight-search-normalize.mapper';

@Injectable({
    providedIn: 'root'
})
export class FlightDetailsFacade {
    private readonly detailsService = inject(FlightDetailsService);
    private readonly searchFacade = inject(FlightsSearchFacade);
    private readonly bookingState = inject(BookingStateService);
    private readonly state = inject(FlightDetailsState);
    private lastDetailsTravelersKey = '';
    private detailsTravelersOverride: FlightSearchTraveler[] | null = null;
    readonly isLoading = this.state.isLoading.asReadonly();
    readonly error = this.state.error.asReadonly();
    readonly flightDetails = this.state.flightDetails.asReadonly();
    readonly flightDetailsCache = this.state.flightDetailsCache.asReadonly();
    readonly selectedFlightId = this.state.selectedFlightId.asReadonly();
    readonly loadingFlightIds = this.state.loadingFlightIds.asReadonly();
    readonly selectedFlightDetails = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return null;
        return this.state.getFromCache(selectedId);
    });
    readonly baggageOptions = computed(() => {
        const details = this.selectedFlightDetails();
        if (!details?.baggage_options)
            return null;
        return details.baggage_options;
    });
    readonly mealOptions = computed(() => {
        const details = this.selectedFlightDetails();
        return details?.meal_options || [];
    });
    readonly seatMap = computed(() => {
        const details = this.selectedFlightDetails();
        return details?.seat_map || null;
    });
    readonly preferenceOptions = computed(() => {
        const details = this.flightDetails() ?? this.selectedFlightDetails();
        return details?.preference_options || this.selectedFlightDetails()?.preference_options || null;
    });
    readonly travelerPreferences = computed(() => {
        const details = this.flightDetails() ?? this.selectedFlightDetails();
        return details?.traveler_preferences ?? [];
    });
    readonly insurance = computed(() => {
        const details = this.selectedFlightDetails();
        return details?.insurance || null;
    });
    readonly upgradeOptions = computed(() => {
        const details = this.selectedFlightDetails();
        return details?.upgrade_options || [];
    });
    readonly requiresApproval = computed(() =>
        resolveFlightRequiresApproval(this.flightDetails()),
    );
    readonly allFlightIds = computed(() => {
        const mainFlight = this.flightDetails();
        if (!mainFlight)
            return [];
        return this.extractFlightIds(mainFlight);
    });
    readonly flightSegments = computed(() => {
        const mainFlight = this.flightDetails();
        if (!mainFlight)
            return [];
        const segments: Array<{
            flightId: number;
            label: string;
        }> = [];
        segments.push({
            flightId: mainFlight.id,
            label: `${mainFlight.from_airport.city?.name || mainFlight.from_airport.code} → ${mainFlight.to_airport.city?.name || mainFlight.to_airport.code}`
        });
        if (mainFlight.return_trip_id) {
            const returnFlightDetails = this.state.getFromCache(mainFlight.return_trip_id);
            if (returnFlightDetails) {
                segments.push({
                    flightId: returnFlightDetails.id,
                    label: `${returnFlightDetails.from_airport.city?.name || returnFlightDetails.from_airport.code} → ${returnFlightDetails.to_airport.city?.name || returnFlightDetails.to_airport.code}`
                });
            }
            else if (mainFlight.return_segment) {
                segments.push({
                    flightId: mainFlight.return_trip_id,
                    label: `${mainFlight.return_segment.from_airport.city?.name || mainFlight.return_segment.from_airport.code} → ${mainFlight.return_segment.to_airport.city?.name || mainFlight.return_segment.to_airport.code}`
                });
            }
        }
        else if (mainFlight.return_flight) {
            const returnFlight = mainFlight.return_flight;
            segments.push({
                flightId: returnFlight.id,
                label: `${returnFlight.from_airport.city?.name || returnFlight.from_airport.code} → ${returnFlight.to_airport.city?.name || returnFlight.to_airport.code}`
            });
        }
        if (mainFlight.child_segment_ids && mainFlight.child_segment_ids.length > 0) {
            mainFlight.child_segment_ids.forEach((segmentId) => {
                const segmentDetails = this.state.getFromCache(segmentId);
                if (segmentDetails) {
                    segments.push({
                        flightId: segmentDetails.id,
                        label: `${segmentDetails.from_airport.city?.name || segmentDetails.from_airport.code} → ${segmentDetails.to_airport.city?.name || segmentDetails.to_airport.code}`
                    });
                }
                else {
                    segments.push({
                        flightId: segmentId,
                        label: `Segment ${segmentId}`
                    });
                }
            });
        }
        else if (mainFlight.child_segments) {
            let current: FlightDetails | undefined = mainFlight.child_segments;
            while (current) {
                segments.push({
                    flightId: current.id,
                    label: `${current.from_airport.city?.name || current.from_airport.code} → ${current.to_airport.city?.name || current.to_airport.code}`
                });
                current = current.child_segments;
            }
        }
        return segments;
    });
    extractFlightIds(mainFlight: FlightDetails): number[] {
        const ids: number[] = [mainFlight.id];
        if (mainFlight.return_trip_id) {
            ids.push(mainFlight.return_trip_id);
        }
        else if (mainFlight.return_flight) {
            ids.push(mainFlight.return_flight.id);
        }
        if (mainFlight.child_segment_ids && mainFlight.child_segment_ids.length > 0) {
            ids.push(...mainFlight.child_segment_ids);
        }
        else if (mainFlight.child_segments) {
            let current: FlightDetails | undefined = mainFlight.child_segments;
            while (current) {
                ids.push(current.id);
                current = current.child_segments;
            }
        }
        return ids;
    }

    private resolveSearchPayload(): FlightSearchRequest | null {
        const payload = this.searchFacade.buildSearchRequestPayload(false);
        if (!payload) {
            return null;
        }
        const travelers = this.resolveDetailsTravelers();
        if (!travelers.length) {
            return payload;
        }
        const bookingForStillSelected = travelers.some((traveler) => traveler.traveler_id === payload.booking_for);
        return {
            ...payload,
            travelers,
            booking_for: bookingForStillSelected ? payload.booking_for : travelers[0].traveler_id,
        };
    }
    private resolveDetailsTravelers(): FlightSearchTraveler[] {
        if (this.detailsTravelersOverride?.length) {
            return this.detailsTravelersOverride;
        }
        const bookingTravelers = this.bookingState.travelers()
            .filter((traveler) => (traveler.traveler_id ?? 0) > 0)
            .map((traveler) => ({
                traveler_id: traveler.traveler_id as number,
                traveler_type: traveler.traveler_type ?? 'user',
            }));
        if (bookingTravelers.length) {
            return bookingTravelers;
        }
        return this.searchFacade.buildSearchRequestPayload(false)?.travelers ?? [];
    }
    private detailsTravelersKey(payload: FlightSearchRequest | null): string {
        return JSON.stringify(payload?.travelers ?? []);
    }

    private failMissingSearchPayload(): void {
        this.state.setError('Search criteria required to load flight details');
        this.state.setFlightDetails(null);
        this.state.setLoading(false);
    }

    private normalizeDetails(details: FlightDetails): FlightDetails {
        return normalizeFlightDetailsFromApi(details);
    }

    loadFlightDetails(flightId: number, options?: { refresh?: boolean }): void {
        const payload = this.resolveSearchPayload();
        const travelersKey = this.detailsTravelersKey(payload);
        const travelersChanged = this.lastDetailsTravelersKey !== '' && travelersKey !== this.lastDetailsTravelersKey;
        if (travelersChanged) {
            this.state.clearCache();
        }
        if (!options?.refresh && !travelersChanged) {
            const cached = this.state.getFromCache(flightId);
            if (cached) {
                const details = this.normalizeDetails(cached);
                this.lastDetailsTravelersKey = travelersKey;
                this.state.setFlightDetails(details);
                this.state.setSelectedFlightId(flightId);
                this.state.setLoading(false);
                this.state.setError(null);
                const otherIds = this.extractFlightIds(cached).filter(id => id !== flightId);
                if (otherIds.length > 0) {
                    this.preloadFlightDetails(otherIds);
                }
                return;
            }
            if (this.state.isLoadingFlightId(flightId)) {
                this.state.setLoading(true);
                return;
            }
        }

        if (!payload) {
            this.failMissingSearchPayload();
            return;
        }

        this.lastDetailsTravelersKey = travelersKey;
        this.state.addLoadingFlightId(flightId);
        this.state.setLoading(true);
        this.state.setError(null);
        this.detailsService.getFlightDetails(flightId, payload).subscribe({
            next: (response) => {
                this.state.removeLoadingFlightId(flightId);
                if (response.status && response.data) {
                    const details = this.normalizeDetails(response.data);
                    this.state.setFlightDetails(details);
                    const allIds = this.extractFlightIds(details);
                    this.state.addToCache(flightId, details);
                    const otherIds = allIds.filter(id => id !== flightId);
                    if (otherIds.length > 0) {
                        this.preloadFlightDetails(otherIds);
                    }
                    if (allIds.length > 0) {
                        this.selectFlight(allIds[0]);
                    }
                }
                else {
                    this.state.setError(response.message || 'Failed to load flight details');
                    this.state.setFlightDetails(null);
                }
                this.state.setLoading(false);
            },
            error: (error) => {
                this.state.removeLoadingFlightId(flightId);
                const errorMessage = error?.error?.message || error?.message || 'An error occurred while loading flight details';
                this.state.setError(errorMessage);
                this.state.setFlightDetails(null);
                this.state.setLoading(false);
            }
        });
    }
    reloadFlightDetailsForTravelers(flightId: number, travelers: FlightSearchTraveler[]): void {
        this.detailsTravelersOverride = travelers;
        this.state.clearCache();
        this.lastDetailsTravelersKey = '';
        this.loadFlightDetails(flightId, { refresh: true });
    }
    preloadFlightDetails(flightIds: number[]): void {
        const uncachedIds = flightIds.filter(id => !this.state.getFromCache(id) && !this.state.isLoadingFlightId(id));
        if (uncachedIds.length === 0) {
            return;
        }
        const payload = this.resolveSearchPayload();
        if (!payload) {
            return;
        }
        uncachedIds.forEach(id => this.state.addLoadingFlightId(id));
        const requests = uncachedIds.map(id => this.detailsService.getFlightDetails(id, payload).pipe(catchError(error => {
            this.state.removeLoadingFlightId(id);
            return of(null);
        })));
        forkJoin(requests).subscribe({
            next: (responses) => {
                responses.forEach((response, index) => {
                    const flightId = uncachedIds[index];
                    this.state.removeLoadingFlightId(flightId);
                    if (response?.status && response.data) {
                        const details = this.normalizeDetails(response.data);
                        this.state.addToCache(flightId, details);
                        if (
                            !this.state.flightDetails() ||
                            this.state.flightDetails()?.id === flightId
                        ) {
                            this.state.setFlightDetails(details);
                            this.state.setLoading(false);
                            this.state.setError(null);
                        }
                    }
                });
            },
            error: (error) => {
                uncachedIds.forEach(id => this.state.removeLoadingFlightId(id));
            }
        });
    }
    selectFlight(flightId: number): void {
        this.state.setSelectedFlightId(flightId);
        if (!this.state.getFromCache(flightId) && !this.state.isLoadingFlightId(flightId)) {
            this.preloadFlightDetails([flightId]);
        }
    }
    getFlightDetails(flightId: number): FlightDetails | null {
        return this.state.getFromCache(flightId);
    }
    updateUserPreferences(userId: number, payload: EmployeePreferencesPayload) {
        return this.detailsService.updateUserPreferences(userId, payload);
    }
    applySavedTravelerPreference(preference: TravelerPreference): void {
        const details = this.state.flightDetails();
        if (!details) {
            return;
        }
        const current = details.traveler_preferences ?? [];
        const next = current.some((item) => item.traveler_id === preference.traveler_id)
            ? current.map((item) => item.traveler_id === preference.traveler_id ? preference : item)
            : [...current, preference];
        this.state.setFlightDetails({
            ...details,
            traveler_preferences: next,
        });
    }
    reset(): void {
        this.lastDetailsTravelersKey = '';
        this.detailsTravelersOverride = null;
        this.state.reset();
    }
}
