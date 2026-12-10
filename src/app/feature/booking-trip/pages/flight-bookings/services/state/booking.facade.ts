import { Injectable, inject, computed, effect, signal, untracked } from '@angular/core';
import { BookingApiService } from '../api/booking-api.service';
import { BookingStateService } from './booking.state';
import { BookingRequest, BookingSegmentState, SegmentTravelerState, TravelerData } from '../models/booking.model';
import type { TravelerFormItem } from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import { FlightsSearchFacade } from './flights-search.facade';
import { FlightsOptionsFacade } from './flights-options.facade';
import { FlightDetailsFacade } from './flight-details.facade';
import { catchError, of } from 'rxjs';
import {
    buildBaseFare,
    buildOtherServices,
    computeFlightFareSummaryTotal,
    toBaggageSelectOptions,
} from '../../utils/helpers/flight-fare-breakdown.util';
import { mapBookingType, normalizeTravelerRefType, toBookingBillingEntity, toBookingSegments, toTravelerReferences } from '../../utils/mappers/flight-booking-request.mapper';
import { flightTripDetailsFormItemsToTravelerData } from '../../utils/mappers/flight-travelers-ui.mapper';
@Injectable({
    providedIn: 'root'
})
export class BookingFacade {
    private readonly bookingApiService = inject(BookingApiService);
    private readonly state = inject(BookingStateService);
    private readonly flightsSearchFacade = inject(FlightsSearchFacade);
    private readonly flightsOptionsFacade = inject(FlightsOptionsFacade);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    readonly selectedFlightId = this.state.selectedFlightId.asReadonly();
    readonly travelers = this.state.travelers.asReadonly();
    readonly segments = this.state.segments.asReadonly();
    readonly insurance = this.state.insurance.asReadonly();
    readonly paymentMethod = this.state.paymentMethod.asReadonly();
    /** Amazon Pay selection (Personal bookings only). */
    readonly useAmazonPay = signal(false);
    readonly tripName = this.state.tripName.asReadonly();
    readonly reasonForTravel = this.state.reasonForTravel.asReadonly();
    readonly travelRemarks = this.state.travelRemarks.asReadonly();
    readonly bookingType = this.state.bookingType.asReadonly();
    readonly billToClient = this.state.billToClient.asReadonly();
    readonly isLoading = this.state.isLoading.asReadonly();
    readonly error = this.state.error.asReadonly();
    readonly totalTravelers = computed(() => {
        return this.travelers().length;
    });
    readonly canSubmitBooking = computed(() => {
        return this.selectedFlightId() !== null &&
            this.travelers().length > 0 &&
            this.segments().length > 0 &&
            this.tripName().trim().length > 0 &&
            (this.bookingType() !== 'personal' || this.isPaymentValid());
    });
    readonly isPaymentValid = computed(() => {
        if (this.bookingType() !== 'personal') {
            return true;
        }
        if (this.useAmazonPay()) {
            return true;
        }
        return this.paymentMethod() === 'wallet';
    });
    readonly paymentValidationError = computed(() => {
        if (this.bookingType() !== 'personal') {
            return null;
        }
        if (this.useAmazonPay()) {
            return null;
        }
        if (this.paymentMethod() === 'wallet') {
            return null;
        }
        return 'FLIGHT_BOOKING.PAYMENT_ERROR.SELECT_PAYMENT_METHOD';
    });
    readonly isBillingValid = computed(() => this.reasonForTravel().trim().length > 0);
    readonly billingValidationError = computed(() => {
        if (!this.isBillingValid()) {
            return 'FLIGHT_BOOKING.PAYMENT_ERROR.REASON_FOR_TRAVEL_REQUIRED';
        }
        return null;
    });
    readonly canBook = computed(() => {
        const currentStep = 4;
        return this.isPaymentValid();
    });
    readonly fareSummaryBaseFareTranslateParams = computed(() => ({
        count: this.resolveFlightFareSummaryTicketCount()
    }));
    private resolveFareFallbackFlightId(): number | null {
        const fromSelected = this.selectedFlightId();
        if (fromSelected) {
            return fromSelected;
        }
        const main = this.flightDetailsFacade.flightDetails();
        if (main?.id) {
            return main.id;
        }
        const firstSegment = this.segments()[0]?.flightTripId;
        return firstSegment ?? null;
    }

    readonly baseFare = computed(() => {
        const segments = this.segments();
        const cache = this.flightDetailsFacade.flightDetailsCache();
        const ticketCount = this.resolveFlightFareSummaryTicketCount();
        return buildBaseFare(segments, cache, ticketCount, this.resolveFareFallbackFlightId());
    });
    readonly otherServices = computed(() => {
        const segments = this.segments();
        const cache = this.flightDetailsFacade.flightDetailsCache();
        const insuranceState = this.insurance();
        const ticketCount = this.resolveFlightFareSummaryTicketCount();
        return buildOtherServices(
            segments,
            cache,
            insuranceState,
            ticketCount,
            this.resolveFareFallbackFlightId(),
        );
    });
    /** Total fare = sum of all displayed base + other service lines (`price` × travelers when API is consistent). */
    readonly fareSummaryTotal = computed(() => {
        return computeFlightFareSummaryTotal(this.baseFare(), this.otherServices());
    });
    readonly currency = computed(() => {
        const segments = this.segments();
        if (segments.length === 0)
            return 'SAR';
        const cache = this.flightDetailsFacade.flightDetailsCache();
        const firstSegment = segments[0];
        const flightDetails = cache.get(firstSegment.flightTripId);
        return flightDetails?.currency || 'SAR';
    });
    getBaggageOptionsForSegment(segmentIndex: number): Array<{
        value: string;
        label: string;
        baggageId: number;
    }> {
        const segments = this.segments();
        const segment = segments[segmentIndex];
        if (!segment)
            return [];
        const flightDetails = this.flightDetailsFacade.flightDetailsCache().get(segment.flightTripId);
        return toBaggageSelectOptions(flightDetails);
    }

    /** Selected traveler profile ids from flight search (multi “booking for”). */
    private resolveFlightTravelerIdsFromCriteria(): number[] {
        const c = this.flightsSearchFacade.criteria();
        if (!c) {
            return [];
        }
        if (c.travelers?.length) {
            return c.travelers
                .map((t) => Number(t.traveler_id))
                .filter((id) => Number.isFinite(id) && id > 0);
        }
        if (c.booking_for != null && c.booking_for !== undefined) {
            const n = Number(c.booking_for);
            if (Number.isFinite(n) && n > 0) {
                return [n];
            }
        }
        return [];
    }

    /** Ticket count shown in fare summary “adult tickets” line (matches `buildBaseFare`). */
    private resolveFlightFareSummaryTicketCount(): number {
        const criteriaIds = this.resolveFlightTravelerIdsFromCriteria();
        const stateTravelers = this.travelers();
        return Math.max(
            1,
            stateTravelers.length > 0
                ? stateTravelers.length
                : criteriaIds.length > 0
                    ? criteriaIds.length
                    : 1
        );
    }

    private travelerMetaForSlot(ids: number[], slotIndex: number): { id: number | undefined; travelerType: 'user' | 'family_member' } {
        if (!ids.length) {
            return { id: undefined, travelerType: 'user' };
        }
        const id = ids[Math.min(slotIndex, ids.length - 1)];
        return {
            id,
            travelerType: this.flightsOptionsFacade.resolveTravelerDetailsType(id),
        };
    }

    updateRootTraveler(index: number, traveler: Partial<TravelerData>): void {
        this.state.updateTraveler(index, traveler);
    }

    constructor() {
        effect(() => {
            const segments = this.segments();
            const travelers = this.travelers();
            const criteria = this.flightsSearchFacade.criteria();
            const hasBookingTravelers = this.resolveFlightTravelerIdsFromCriteria().length > 0;
            if (segments.length > 0 && travelers.length > 0 && criteria && hasBookingTravelers) {
                untracked(() => {
                    this.ensureTravelerIdsFromBookingFor();
                });
            }
        });
        effect(() => {
            const apiTravelers = this.flightsOptionsFacade.travelersDataList();
            if (apiTravelers.length === 0) {
                return;
            }
            untracked(() => this.syncTravelerTypesFromSources());
        });
        effect(() => {
            const criteria = this.flightsSearchFacade.criteria();
            if (!criteria || this.resolveFlightTravelerIdsFromCriteria().length === 0) {
                return;
            }
            if (this.travelers().length > 0) {
                return;
            }
            untracked(() => this.initializeTravelersFromSearchCriteria());
        });
    }
    initializeBooking(flightId: number, travelers: TravelerData[]): void {
        const existingState = this.state.selectedFlightId();
        const existingTravelers = this.state.travelers();
        const existingSegments = this.state.segments();
        if (existingState === flightId && existingSegments.length > 0) {
            if (this.state.selectedFlightId() !== flightId) {
                this.state.setSelectedFlightId(flightId);
            }
            untracked(() => {
                this.ensureTravelerIdsFromBookingFor();
            });
            setTimeout(() => {
                this.ensureTravelerIdsFromBookingFor();
            }, 100);
            return;
        }
        this.state.setSelectedFlightId(flightId);
        if (travelers.length > 0) {
            this.state.setTravelers(travelers);
            this.ensureTravelerIdsFromBookingFor();
        }
        else {
            this.initializeTravelersFromSearchCriteria();
        }
        this.initializeSegments(flightId);
    }
    private ensureTravelerIdsFromBookingFor(): void {
        const travelers = this.travelers();
        if (travelers.length === 0) {
            return;
        }
        const ids = this.resolveFlightTravelerIdsFromCriteria();
        if (!ids.length) {
            setTimeout(() => {
                if (this.resolveFlightTravelerIdsFromCriteria().length > 0) {
                    this.ensureTravelerIdsFromBookingFor();
                }
            }, 200);
            return;
        }
        let needsUpdate = false;
        const updatedTravelers = travelers.map((t, idx) => {
            if (t.traveler_id != null && t.traveler_id > 0) {
                return t;
            }
            const meta = this.travelerMetaForSlot(ids, idx);
            if (!meta.id) {
                return t;
            }
            needsUpdate = true;
            return {
                ...t,
                traveler_id: meta.id,
                traveler_type: meta.travelerType,
            };
        });
        if (needsUpdate) {
            this.state.setTravelers(updatedTravelers);
        }
    }

    /** Corrects persisted `traveler_type` once `/api/travelers` or search criteria is available. */
    private syncTravelerTypesFromSources(): void {
        const rows = this.travelers();
        if (rows.length === 0) {
            return;
        }
        let changed = false;
        const updated = rows.map((row) => {
            const id = row.traveler_id;
            if (id == null || id <= 0) {
                return row;
            }
            const resolved = this.flightsOptionsFacade.resolveTravelerDetailsType(id);
            if (row.traveler_type === resolved) {
                return row;
            }
            changed = true;
            return { ...row, traveler_type: resolved };
        });
        if (changed) {
            this.state.setTravelers(updated);
        }
    }

    private buildTravelersFromSearchCriteria(): TravelerData[] {
        const criteria = this.flightsSearchFacade.criteria();
        const refs = criteria?.travelers ?? [];
        if (refs.length > 0) {
            return refs.map((t, index) => ({
                index,
                type: 'adult' as const,
                traveler_id: Number(t.traveler_id),
                traveler_type: normalizeTravelerRefType(t.traveler_type),
            }));
        }
        const ids = this.resolveFlightTravelerIdsFromCriteria();
        return ids.map((id, index) => {
            const meta = this.travelerMetaForSlot(ids, index);
            return {
                index,
                type: 'adult' as const,
                traveler_id: meta.id,
                traveler_type: meta.travelerType,
            };
        });
    }

    private initializeTravelersFromSearchCriteria(): void {
        const travelers = this.buildTravelersFromSearchCriteria();
        this.state.setTravelers(travelers);
    }

    /**
     * Trip-details add/remove travelers: replace root travelers, remap bags/meals/seats per segment.
     */
    applyTripDetailsTravelerFormItems(items: TravelerFormItem[]): void {
        const prevRoot = [...untracked(() => this.travelers())];
        const list = untracked(() => this.flightsOptionsFacade.travelersDataList());
        const nextRoot = flightTripDetailsFormItemsToTravelerData(items, prevRoot, list);
        this.remapAllSegmentTravelerSlots(prevRoot, nextRoot);
        this.state.setTravelers(nextRoot);
        untracked(() => {
            this.ensureTravelerIdsFromBookingFor();
        });
    }

    private mapSegmentTravelersToNewRoot(
        oldSlots: SegmentTravelerState[],
        prevRoot: TravelerData[],
        nextRoot: TravelerData[],
    ): SegmentTravelerState[] {
        const usedOld = new Set<number>();
        return nextRoot.map((nr, j) => {
            let oldIdx = -1;
            if (nr.traveler_id != null && nr.traveler_id > 0) {
                oldIdx = prevRoot.findIndex((p, i) => !usedOld.has(i) && p.traveler_id === nr.traveler_id);
            }
            if (oldIdx < 0 && j < prevRoot.length && j < oldSlots.length) {
                const pr = prevRoot[j];
                const sameId = (pr.traveler_id ?? 0) === (nr.traveler_id ?? 0);
                if (sameId) {
                    oldIdx = j;
                }
            }
            if (oldIdx >= 0 && oldIdx < oldSlots.length) {
                usedOld.add(oldIdx);
                return {
                    ...oldSlots[oldIdx],
                    travelerIndex: j
                };
            }
            return {
                travelerIndex: j,
                meals: [],
                baggage: [],
                seatId: undefined
            };
        });
    }

    private remapAllSegmentTravelerSlots(prevRoot: TravelerData[], nextRoot: TravelerData[]): void {
        const segments = this.segments();
        if (segments.length === 0) {
            return;
        }
        segments.forEach((segment, segmentIndex) => {
            const newSlots = this.mapSegmentTravelersToNewRoot(segment.travelers, prevRoot, nextRoot);
            this.state.updateSegment(segmentIndex, { travelers: newSlots });
        });
    }
    private initializeSegments(flightId: number): void {
        const segment: BookingSegmentState = {
            flightTripId: flightId,
            travelers: this.travelers().map((traveler, index) => ({
                travelerIndex: index,
                meals: [],
                baggage: []
            })),
            baggage: [],
            upgrades: []
        };
        this.state.setSegments([segment]);
    }
    private expectedSegmentTripIds(flightDetails: any): number[] {
        const ids: number[] = [flightDetails.id];
        if (flightDetails.return_trip_id) {
            ids.push(flightDetails.return_trip_id);
        }
        else if (flightDetails.return_flight) {
            ids.push(flightDetails.return_flight.id);
        }
        if (flightDetails.child_segment_ids?.length > 0) {
            ids.push(...flightDetails.child_segment_ids);
        }
        else if (flightDetails.child_segments) {
            let current: any = flightDetails.child_segments;
            while (current) {
                ids.push(current.id);
                current = current.child_segments;
            }
        }
        return ids;
    }
    initializeSegmentsFromFlightDetails(flightDetails: any): void {
        const existingSegments = this.segments();
        if (existingSegments.length > 0) {
            const expectedIds = this.expectedSegmentTripIds(flightDetails);
            const existingIds = existingSegments.map(s => s.flightTripId);
            const segmentsAlreadyMatch = expectedIds.length === existingIds.length &&
                expectedIds.every((id, index) => existingIds[index] === id);
            if (segmentsAlreadyMatch) {
                setTimeout(() => {
                    this.ensureTravelerIdsFromBookingFor();
                }, 100);
                return;
            }
        }
        const segments: BookingSegmentState[] = [];
        const travelers = this.travelers();
        const criteriaCount = this.resolveFlightTravelerIdsFromCriteria().length;
        const totalTravelers = travelers.length > 0 ? travelers.length : Math.max(criteriaCount, 1);
        const createTravelersForSegment = () => {
            return Array.from({ length: totalTravelers }, (_, index) => ({
                travelerIndex: index,
                meals: [],
                baggage: []
            }));
        };
        segments.push({
            flightTripId: flightDetails.id,
            travelers: createTravelersForSegment(),
            baggage: [],
            upgrades: []
        });
        if (flightDetails.return_trip_id) {
            segments.push({
                flightTripId: flightDetails.return_trip_id,
                travelers: createTravelersForSegment(),
                baggage: [],
                upgrades: []
            });
        }
        else if (flightDetails.return_flight) {
            segments.push({
                flightTripId: flightDetails.return_flight.id,
                travelers: createTravelersForSegment(),
                baggage: [],
                upgrades: []
            });
        }
        if (flightDetails.child_segment_ids && flightDetails.child_segment_ids.length > 0) {
            flightDetails.child_segment_ids.forEach((segmentId: number) => {
                segments.push({
                    flightTripId: segmentId,
                    travelers: createTravelersForSegment(),
                    baggage: [],
                    upgrades: []
                });
            });
        }
        else if (flightDetails.child_segments) {
            let current: any = flightDetails.child_segments;
            while (current) {
                segments.push({
                    flightTripId: current.id,
                    travelers: createTravelersForSegment(),
                    baggage: [],
                    upgrades: []
                });
                current = current.child_segments;
            }
        }
        this.state.setSegments(segments);
        setTimeout(() => {
            this.ensureTravelerIdsFromBookingFor();
        }, 100);
    }
    updateTravelerSegment(segmentIndex: number, travelerIndex: number, updates: Partial<BookingSegmentState['travelers'][0]>): void {
        const currentSegments = this.segments();
        const currentSegment = currentSegments[segmentIndex];
        if (!currentSegment)
            return;
        const updatedTravelers = currentSegment.travelers.map((t, i) => {
            if (i === travelerIndex) {
                return {
                    ...t,
                    ...updates,
                    baggage: updates.baggage !== undefined
                        ? (Array.isArray(updates.baggage)
                            ? updates.baggage.map(b => ({ ...b }))
                            : updates.baggage)
                        : t.baggage,
                    meals: updates.meals !== undefined
                        ? updates.meals.map((m) => ({ ...m }))
                        : t.meals
                };
            }
            return t;
        });
        this.state.updateSegment(segmentIndex, {
            travelers: updatedTravelers
        });
    }
    updateTravelerBaggage(segmentIndex: number, travelerIndex: number, baggage: Array<{
        baggage_pricing_id: number;
    }>): void {
        this.updateTravelerSegment(segmentIndex, travelerIndex, { baggage });
    }
    /**
     * Set meal quantity for one option on one traveler (train-style units).
     * `units <= 0` removes that meal line.
     */
    selectMealUnits(segmentIndex: number, travelerIndex: number, mealOptionId: number, units: number): void {
        const currentSegments = this.segments();
        const currentSegment = currentSegments[segmentIndex];
        if (!currentSegment) {
            return;
        }
        const t = currentSegment.travelers[travelerIndex];
        if (!t) {
            return;
        }
        const prev = [...(t.meals ?? [])];
        const ix = prev.findIndex((m) => m.meal_option_id === mealOptionId);
        let next: import('../models/booking.model').TravelerMealLine[];
        if (units <= 0) {
            next = ix >= 0 ? prev.filter((_, i) => i !== ix) : prev;
        }
        else if (ix >= 0) {
            next = prev.map((m, i) =>
                i === ix ? { meal_option_id: mealOptionId, units } : m,
            );
        }
        else {
            next = [...prev, { meal_option_id: mealOptionId, units }];
        }
        this.updateTravelerSegment(segmentIndex, travelerIndex, { meals: next });
    }
    /**
     * Sets the same meal quantity for every traveler on the segment (shared meal choice).
     */
    selectMealUnitsForAllTravelers(segmentIndex: number, mealOptionId: number, units: number): void {
        const currentSegments = this.segments();
        const currentSegment = currentSegments[segmentIndex];
        if (!currentSegment) {
            return;
        }
        const updatedTravelers = currentSegment.travelers.map((t) => {
            const prev = [...(t.meals ?? [])];
            const ix = prev.findIndex((m) => m.meal_option_id === mealOptionId);
            let next: import('../models/booking.model').TravelerMealLine[];
            if (units <= 0) {
                next = ix >= 0 ? prev.filter((_, i) => i !== ix) : prev;
            }
            else if (ix >= 0) {
                next = prev.map((m, i) =>
                    i === ix ? { meal_option_id: mealOptionId, units } : m,
                );
            }
            else {
                next = [...prev, { meal_option_id: mealOptionId, units }];
            }
            return { ...t, meals: next };
        });
        this.state.updateSegment(segmentIndex, { travelers: updatedTravelers });
    }
    updateTravelerSeat(segmentIndex: number, travelerIndex: number, seatId?: number): void {
        this.updateTravelerSegment(segmentIndex, travelerIndex, {
            seatId
        });
    }
    /**
     * Clears seat and meal selections for every traveler on all segments (e.g. when navigating back from the seat step).
     * Baggage and other segment fields are kept.
     */
    clearSeatAndMealSelections(): void {
        const segments = this.segments();
        segments.forEach((segment, segmentIndex) => {
            const clearedTravelers = segment.travelers.map((t) => ({
                ...t,
                seatId: undefined,
                meals: []
            }));
            this.state.updateSegment(segmentIndex, { travelers: clearedTravelers });
        });
    }
    updateTravelerPreferences(travelerIndex: number, preferences: Partial<import('../models/booking.model').TravelerPreferences>): void {
        let travelers = untracked(() => this.travelers());
        if (travelers.length === 0) {
            const newTravelers = this.buildTravelersFromSearchCriteria();
            if (newTravelers.length > 0) {
                this.state.setTravelers(newTravelers);
                travelers = newTravelers;
            }
            else {
                const ids = this.resolveFlightTravelerIdsFromCriteria();
                const totalNeeded = Math.max(1, travelerIndex + 1);
                const fallback: TravelerData[] = [];
                for (let i = 0; i < totalNeeded; i++) {
                    const meta = this.travelerMetaForSlot(ids, i);
                    fallback.push({
                        index: i,
                        type: 'adult',
                        traveler_id: meta.id,
                        traveler_type: meta.travelerType
                    });
                }
                if (fallback.length > 0) {
                    this.state.setTravelers(fallback);
                    travelers = fallback;
                }
            }
        }
        if (travelerIndex >= 0 && travelerIndex < travelers.length && travelers[travelerIndex]) {
            const currentTraveler = travelers[travelerIndex];
            const currentPreferences = currentTraveler.preferences || {};
            const mergedPreferences = { ...currentPreferences, ...preferences };
            this.state.updateTraveler(travelerIndex, {
                preferences: mergedPreferences
            });
        }
        else {
            if (travelerIndex >= 0) {
                const ids = this.resolveFlightTravelerIdsFromCriteria();
                const currentTravelers = untracked(() => this.travelers());
                const updatedTravelers = [...currentTravelers];
                while (updatedTravelers.length <= travelerIndex) {
                    const newIndex = updatedTravelers.length;
                    const meta = this.travelerMetaForSlot(ids, newIndex);
                    updatedTravelers.push({
                        index: newIndex,
                        type: 'adult',
                        traveler_id: meta.id,
                        traveler_type: meta.travelerType
                    });
                }
                const existingTraveler = updatedTravelers[travelerIndex];
                const existingPreferences = existingTraveler?.preferences || {};
                updatedTravelers[travelerIndex] = {
                    ...existingTraveler,
                    preferences: { ...existingPreferences, ...preferences }
                };
                this.state.setTravelers(updatedTravelers);
            }
        }
    }
    getSegmentIndexByFlightId(flightTripId: number): number | null {
        const segments = this.segments();
        const index = segments.findIndex(seg => seg.flightTripId === flightTripId);
        return index >= 0 ? index : null;
    }
    updateInsurance(insurance: import('../models/booking.model').InsuranceReference[]): void {
        this.state.setInsurance(insurance);
    }
    updateTripName(name: string): void {
        this.state.setTripName(name);
    }
    updateReasonForTravel(reason: string): void {
        this.state.setReasonForTravel(reason);
    }
    updateTravelRemarks(remarks: string): void {
        this.state.setTravelRemarks(remarks);
    }
    updateBillToClient(bill: boolean): void {
        this.state.setBillToClient(bill);
    }
    updatePaymentMethod(method: 'wallet' | null): void {
        this.state.setPaymentMethod(method);
    }
    setUseAmazonPay(useAmazonPay: boolean): void {
        this.useAmazonPay.set(useAmazonPay);
        if (useAmazonPay) {
            this.state.setPaymentMethod(null);
        }
    }
    setSegmentUpgrades(segmentIndex: number, upgradeIds: number[]): void {
        const segments = this.segments();
        const segment = segments[segmentIndex];
        if (!segment) {
            return;
        }
        this.state.updateSegment(segmentIndex, {
            upgrades: upgradeIds.map((upgradeId) => ({ upgrade_id: upgradeId }))
        });
    }
    setUpgradesForFlightId(flightTripId: number, upgradeIds: number[]): void {
        this.state.setSelectedFlightId(flightTripId);
        const segments = this.segments();
        const existingIndex = segments.findIndex((segment) => segment.flightTripId === flightTripId);
        if (existingIndex >= 0) {
            this.setSegmentUpgrades(existingIndex, upgradeIds);
            return;
        }
        const travelers = this.travelers();
        this.state.setSegments([
            ...segments,
            {
                flightTripId,
                travelers: travelers.map((traveler, index) => ({
                    travelerIndex: index,
                    seatId: undefined,
                    meals: [],
                    baggage: []
                })),
                baggage: [],
                upgrades: upgradeIds.map((upgradeId) => ({ upgrade_id: upgradeId }))
            }
        ]);
    }
    submitBooking(options?: { isHold?: boolean }): import('rxjs').Observable<{
        success: boolean;
        status?: boolean;
        message: string;
        data?: import('../models/booking.model').BookingApiResponse['data'];
    }> {
        const isHold = options?.isHold === true;
        if (!isHold && !this.isBillingValid()) {
            const errorMessage = this.billingValidationError() || 'REASON_FOR_TRAVEL_REQUIRED';
            this.state.setError(errorMessage);
            return of({ success: false, message: errorMessage });
        }
        if (!isHold && !this.isPaymentValid()) {
            const errorMessage = this.paymentValidationError() || 'Please select a payment method';
            this.state.setError(errorMessage);
            return of({ success: false, message: errorMessage });
        }
        this.state.setLoading(true);
        this.state.setError(null);
        const request = this.buildBookingRequest(isHold);
        return this.bookingApiService.createBooking(request).pipe(catchError((error) => {
            const errorMessage = error?.error?.message || error?.message || 'An error occurred while creating the booking';
            this.state.setError(errorMessage);
            this.state.setLoading(false);
            return of({ success: false, message: errorMessage, status: false });
        })).pipe(catchError((error) => {
            const errorMessage = error?.error?.message || error?.message || 'An error occurred';
            this.state.setError(errorMessage);
            this.state.setLoading(false);
            return of({ success: false, message: errorMessage });
        })) as import('rxjs').Observable<{
            success: boolean;
            status?: boolean;
            message: string;
            data?: import('../models/booking.model').BookingApiResponse['data'];
        }>;
    }
    private submitBookingInternal(): void {
        if (!this.canSubmitBooking()) {
            this.state.setError('Please complete all required fields');
            return;
        }
        this.state.setLoading(true);
        this.state.setError(null);
        const request = this.buildBookingRequest();
        this.bookingApiService.createBooking(request).subscribe({
            next: (response) => {
                if (response.status) {
                    this.state.setLoading(false);
                }
                else {
                    this.state.setError(response.message || 'Booking failed');
                    this.state.setLoading(false);
                }
            },
            error: (error) => {
                const errorMessage = error?.error?.message || error?.message || 'An error occurred while creating the booking';
                this.state.setError(errorMessage);
                this.state.setLoading(false);
            }
        });
    }
    buildBookingPayload(): BookingRequest {
        return this.buildBookingRequest();
    }
    private buildBookingRequest(isHold = false): BookingRequest {
        const segments = toBookingSegments(this.segments());
        const ids = this.resolveFlightTravelerIdsFromCriteria();
        const defaultMeta = this.travelerMetaForSlot(ids, 0);
        const defaultTravelerId = defaultMeta.id;
        const defaultTravelerType = defaultMeta.travelerType;
        const stateBookingType = this.bookingType();
        const bookingType = mapBookingType(stateBookingType);
        const rootTravelers = this.travelers();
        const travelers = toTravelerReferences(rootTravelers, defaultTravelerId, defaultTravelerType);
        let insurance: import('../models/booking.model').InsuranceReference[] | undefined;
        const stateInsurance = this.insurance();
        if (stateInsurance && stateInsurance.length > 0) {
            insurance = stateInsurance;
        }
        else if (this.segments().length > 0) {
            const firstSegment = this.segments()[0];
            const flightDetails = this.flightDetailsFacade.getFlightDetails(firstSegment.flightTripId);
            if (flightDetails?.insurance?.id) {
                insurance = [{
                        insurance_provider_id: flightDetails.insurance.id
                    }];
            }
        }
        const upgrades = this.segments()
            .flatMap(segment => segment.upgrades ?? [])
            .filter((upgrade, index, arr) =>
                arr.findIndex((item) => item.upgrade_id === upgrade.upgrade_id) === index
            );
        let tripName = this.tripName()?.trim() || '';
        if (!tripName && this.segments().length > 0) {
            const firstSegment = this.segments()[0];
            const flightDetails = this.flightDetailsFacade.getFlightDetails(firstSegment.flightTripId);
            if (flightDetails) {
                const fromCity = flightDetails.from_airport?.city?.name || flightDetails.from_airport?.code || '';
                const toCity = flightDetails.to_airport?.city?.name || flightDetails.to_airport?.code || '';
                if (fromCity && toCity) {
                    if (flightDetails.return_flight) {
                        tripName = `${fromCity} to ${toCity} (Round Trip)`;
                    }
                    else if (flightDetails.child_segments) {
                        let lastCity = toCity;
                        let current: any = flightDetails.child_segments;
                        while (current) {
                            lastCity = current.to_airport?.city?.name || current.to_airport?.code || lastCity;
                            current = current.child_segments;
                        }
                        tripName = `${fromCity} to ${lastCity} (Multi City)`;
                    }
                    else {
                        tripName = `${fromCity} to ${toCity}`;
                    }
                }
            }
        }
        const isPersonal = stateBookingType === 'personal';
        const bookingPayload: BookingRequest = {
            is_hold: isHold,
            booking_type: bookingType,
            flight_trip_id: this.selectedFlightId()!,
            trip_name: tripName,
            travelers,
            segments,
            insurance,
            upgrades: upgrades.length > 0 ? upgrades : undefined,
        };
        if (!isHold) {
            bookingPayload.billing_entity = toBookingBillingEntity({
                reasonForTravel: this.reasonForTravel(),
                travelRemarks: this.travelRemarks(),
                billToClient: this.billToClient(),
            });
            if (isPersonal && this.useAmazonPay()) {
                bookingPayload.payment_method = 'amazon';
            } else {
                bookingPayload.payment_method = 'wallet';
            }
        }
        return bookingPayload;
    }
    reset(): void {
        this.state.reset();
    }
}
