import { Injectable, signal, effect, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { BookingState, TravelerData, BookingSegmentState, InsuranceReference } from '../models/booking.model';
import type { TripBookingForType } from '../../../../shared/models/trip-booking-type.model';
import { normalizeTripBookingType } from '../../../../shared/utils/trip-booking-type.util';
import { SessionStorageService } from './session-storage.service';
@Injectable({
    providedIn: 'root'
})
export class BookingStateService {
    private readonly storageService = inject(SessionStorageService);
    private readonly STORAGE_KEY = 'alma_flight_booking_state';
    private isInitializing = true;
    readonly selectedFlightId = signal<number | null>(this.loadSelectedFlightId());
    readonly travelers = signal<TravelerData[]>(this.loadTravelers());
    readonly segments = signal<BookingSegmentState[]>(this.loadSegments());
    readonly insurance = signal<InsuranceReference[]>(this.loadInsurance());
    readonly paymentMethod = signal<'wallet' | null>(this.loadPaymentMethod());
    readonly tripName = signal<string>(this.loadTripName());
    readonly reasonForTravel = signal<string>(this.loadReasonForTravel());
    readonly travelRemarks = signal<string>(this.loadTravelRemarks());
    readonly bookingType = signal<TripBookingForType>(this.loadBookingType());
    readonly corporateId = signal<number | null>(this.loadCorporateId());
    readonly billToClient = signal<boolean>(this.loadBillToClient());
    readonly isLoading = signal<boolean>(false);
    readonly error = signal<string | null>(null);
    private readonly corporateChangedSubject = new Subject<void>();
    readonly corporateChanged$ = this.corporateChangedSubject.asObservable();
    constructor() {
        this.isInitializing = false;
        effect(() => {
            const selectedFlightId = this.selectedFlightId();
            const travelers = this.travelers();
            const segments = this.segments();
            const insurance = this.insurance();
            const paymentMethod = this.paymentMethod();
            const tripName = this.tripName();
            const reasonForTravel = this.reasonForTravel();
            const travelRemarks = this.travelRemarks();
            const bookingType = this.bookingType();
            const corporateId = this.corporateId();
            const billToClient = this.billToClient();
            if (!this.isInitializing) {
                this.saveToStorage();
            }
        });
    }
    private loadBookingState(): Partial<{
        selectedFlightId: number | null;
        travelers: TravelerData[];
        segments: BookingSegmentState[];
        insurance: InsuranceReference[];
        paymentMethod: 'wallet' | null;
        tripName: string;
        reasonForTravel: string;
        travelRemarks: string;
        bookingType: TripBookingForType | 'lat';
        corporateId?: number | null;
        billToClient: boolean;
    }> {
        const stored = this.storageService.get<{
            selectedFlightId?: number | null;
            travelers?: TravelerData[];
            segments?: BookingSegmentState[];
            insurance?: InsuranceReference[];
            paymentMethod?: 'wallet' | null;
            tripName?: string;
            reasonForTravel?: string;
            travelRemarks?: string;
            bookingType?: TripBookingForType | 'lat';
            corporateId?: number | null;
            billToClient?: boolean;
        }>(this.STORAGE_KEY);
        if (stored) {
            return stored;
        }
        return this.storageService.migrateOldFormat<{
            selectedFlightId?: number | null;
            travelers?: TravelerData[];
            segments?: BookingSegmentState[];
            insurance?: InsuranceReference[];
            paymentMethod?: 'wallet' | null;
            tripName?: string;
            reasonForTravel?: string;
            travelRemarks?: string;
            bookingType?: TripBookingForType | 'lat';
            corporateId?: number | null;
            billToClient?: boolean;
        }>(this.STORAGE_KEY) ?? {};
    }
    private loadSelectedFlightId(): number | null {
        const state = this.loadBookingState();
        return state.selectedFlightId ?? null;
    }
    private loadTravelers(): TravelerData[] {
        const state = this.loadBookingState();
        return state.travelers ?? [];
    }
    private loadSegments(): BookingSegmentState[] {
        const state = this.loadBookingState();
        return state.segments ?? [];
    }
    private loadInsurance(): InsuranceReference[] {
        const state = this.loadBookingState();
        return state.insurance ?? [];
    }
    private loadPaymentMethod(): 'wallet' | null {
        const state = this.loadBookingState();
        return state.paymentMethod === 'wallet' ? 'wallet' : null;
    }
    private loadTripName(): string {
        const state = this.loadBookingState();
        return state.tripName ?? '';
    }
    private loadReasonForTravel(): string {
        const state = this.loadBookingState();
        return state.reasonForTravel ?? '';
    }
    private loadTravelRemarks(): string {
        const state = this.loadBookingState();
        return state.travelRemarks ?? '';
    }
    private loadBookingType(): TripBookingForType {
        const state = this.loadBookingState();
        return this.normalizeBookingType(state.bookingType);
    }

    private loadCorporateId(): number | null {
        const state = this.loadBookingState();
        const id = state.corporateId;
        return typeof id === 'number' && Number.isFinite(id) ? id : null;
    }

    private normalizeBookingType(value: unknown): TripBookingForType {
        return normalizeTripBookingType(value);
    }
    private loadBillToClient(): boolean {
        const state = this.loadBookingState();
        return state.billToClient ?? false;
    }
    private saveToStorage(): void {
        const state = {
            selectedFlightId: this.selectedFlightId(),
            travelers: this.travelers(),
            segments: this.segments(),
            insurance: this.insurance(),
            paymentMethod: this.paymentMethod(),
            tripName: this.tripName(),
            reasonForTravel: this.reasonForTravel(),
            travelRemarks: this.travelRemarks(),
            bookingType: this.bookingType(),
            corporateId: this.corporateId(),
            billToClient: this.billToClient()
        };
        this.storageService.set(this.STORAGE_KEY, state);
    }
    setSelectedFlightId(flightId: number | null): void {
        this.selectedFlightId.set(flightId);
    }
    setTravelers(travelers: TravelerData[]): void {
        this.travelers.set(travelers);
    }
    addTraveler(traveler: TravelerData): void {
        this.travelers.update(travelers => [...travelers, traveler]);
    }
    updateTraveler(index: number, traveler: Partial<TravelerData>): void {
        this.travelers.update(travelers => {
            const updated = [...travelers];
            updated[index] = { ...updated[index], ...traveler };
            return updated;
        });
    }
    removeTraveler(index: number): void {
        this.travelers.update(travelers => travelers.filter((_, i) => i !== index));
    }
    setSegments(segments: BookingSegmentState[]): void {
        this.segments.set(segments);
    }
    updateSegment(segmentIndex: number, segment: Partial<BookingSegmentState>): void {
        this.segments.update(segments => {
            const updated = [...segments];
            updated[segmentIndex] = {
                ...updated[segmentIndex],
                ...segment
            };
            return updated;
        });
    }
    setInsurance(insurance: InsuranceReference[]): void {
        this.insurance.set(insurance);
    }
    setPaymentMethod(method: 'wallet' | null): void {
        this.paymentMethod.set(method);
    }
    setTripName(name: string): void {
        this.tripName.set(name);
    }
    setReasonForTravel(reason: string): void {
        this.reasonForTravel.set(reason);
    }
    setTravelRemarks(remarks: string): void {
        this.travelRemarks.set(remarks);
    }
    setBookingType(type: TripBookingForType): void {
        this.bookingType.set(type);
    }
    setCorporateId(id: number | null): void {
        if (this.corporateId() === id) {
            return;
        }
        this.corporateId.set(id);
        this.corporateChangedSubject.next();
    }
    setBillToClient(bill: boolean): void {
        this.billToClient.set(bill);
    }
    setLoading(loading: boolean): void {
        this.isLoading.set(loading);
    }
    setError(error: string | null): void {
        this.error.set(error);
    }
    reset(): void {
        this.selectedFlightId.set(null);
        this.travelers.set([]);
        this.segments.set([]);
        this.insurance.set([]);
        this.paymentMethod.set(null);
        this.tripName.set('');
        this.reasonForTravel.set('');
        this.travelRemarks.set('');
        this.bookingType.set('business');
        this.corporateId.set(null);
        this.billToClient.set(false);
        this.isLoading.set(false);
        this.error.set(null);
    }
    clearStorage(): void {
        this.storageService.remove(this.STORAGE_KEY);
        this.reset();
    }
}
