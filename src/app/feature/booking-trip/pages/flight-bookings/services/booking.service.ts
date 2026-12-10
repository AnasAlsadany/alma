import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { SessionStorageService } from './state/session-storage.service';
import { BookingStateService } from './state/booking.state';
import { FlightDetailsState } from './state/flight-details.state';
export interface BaseFare {
    [key: string]: number | undefined;
}
export interface OtherService {
    name: string;
    amount: number;
    id?: string;
}
export interface Discount {
    percentage: number;
    amount: number;
}
@Injectable({ providedIn: 'root' })
export class BookingService {
    private readonly storageService = inject(SessionStorageService);
    private readonly bookingState = inject(BookingStateService);
    private readonly flightDetailsState = inject(FlightDetailsState);
    private readonly STORAGE_KEY = 'flight_booking_fare_summary';
    private readonly BOOKING_STATE_KEY = 'alma_flight_booking_state';
    private sessionCheckInterval: ReturnType<typeof setInterval> | null = null;
    readonly currentStep = signal<number>(1);
    readonly isOpen = signal<boolean>(false);
    readonly isApprovalDialogOpen = signal<boolean>(false);
    readonly isOpenReviewDetails = signal<boolean>(false);
    readonly isSessionExpired = signal<boolean>(false);
    readonly baseFare = signal<BaseFare>({});
    readonly otherServices = signal<OtherService[]>([]);
    readonly discounts = signal<Discount>({ percentage: 0, amount: 0 });
    readonly currency = signal<string>('SAR');
    readonly totalCost = computed(() => {
        const baseValues = Object.values(this.baseFare());
        const base = baseValues.reduce((sum: number, value) => sum + (value || 0), 0);
        const services = this.otherServices().reduce((sum: number, service) => sum + service.amount, 0);
        const discount = this.discounts().amount || 0;
        const total = base + services - discount;
        return total;
    });
    readonly isApprovalRequired = signal<boolean>(false);
    constructor() {
        const loadedData = this.loadFareSummaryFromStorage();
        if (loadedData) {
            if (loadedData.baseFare && Object.keys(loadedData.baseFare).length > 0) {
                this.baseFare.set(loadedData.baseFare);
            }
            if (loadedData.otherServices && loadedData.otherServices.length > 0) {
                this.otherServices.set(loadedData.otherServices);
            }
            if (loadedData.currency) {
                this.currency.set(loadedData.currency);
            }
            if (loadedData.discounts) {
                this.discounts.set(loadedData.discounts);
            }
        }
        effect(() => {
            const baseFare = this.baseFare();
            const otherServices = this.otherServices();
            const currency = this.currency();
            const discounts = this.discounts();
            if (Object.keys(baseFare).length > 0 || otherServices.length > 0) {
                this.saveFareSummaryToStorage({
                    baseFare,
                    otherServices,
                    currency,
                    discounts
                });
            }
        });
    }
    private loadBaseFare(): BaseFare {
        const stored = this.loadFareSummaryFromStorage();
        return stored?.baseFare ?? {};
    }
    private loadOtherServices(): OtherService[] {
        const stored = this.loadFareSummaryFromStorage();
        return stored?.otherServices ?? [];
    }
    private loadDiscounts(): Discount {
        const stored = this.loadFareSummaryFromStorage();
        return stored?.discounts ?? { percentage: 0, amount: 0 };
    }
    private loadCurrency(): string {
        const stored = this.loadFareSummaryFromStorage();
        return stored?.currency ?? 'SAR';
    }
    private saveFareSummaryToStorage(data: {
        baseFare: BaseFare;
        otherServices: OtherService[];
        currency: string;
        discounts: Discount;
    }): void {
        this.storageService.set(this.STORAGE_KEY, data);
    }
    private loadFareSummaryFromStorage(): {
        baseFare?: BaseFare;
        otherServices?: OtherService[];
        currency?: string;
        discounts?: Discount;
    } | null {
        const stored = this.storageService.get<{
            baseFare: BaseFare;
            otherServices: OtherService[];
            currency: string;
            discounts: Discount;
        }>(this.STORAGE_KEY);
        if (stored) {
            return stored;
        }
        return this.storageService.migrateOldFormat<{
            baseFare: BaseFare;
            otherServices: OtherService[];
            currency: string;
            discounts: Discount;
        }>(this.STORAGE_KEY) ?? null;
    }
    clearFareSummaryStorage(): void {
        this.storageService.remove(this.STORAGE_KEY);
    }
    readonly modalTitle = signal<string>('FLIGHT_BOOKING.BOOKING_COMPLETED');
    readonly modalIcon = signal<string>('/assets/icons/rihgt.svg');
    readonly modalSubtitle = signal<string>('FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED');
    readonly modalDescription = signal<string>('FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC');
    readonly approvalModalTitle = signal<string>('FLIGHT_BOOKING.TRIP_REQUEST');
    readonly approvalModalIcon = signal<string>('/assets/icons/rihgt.svg');
    readonly approvalModalSubtitle = signal<string>('FLIGHT_BOOKING.APPROVAL_SUBMITTED_SUBTITLE');
    readonly approvalModalDescription = signal<string>('FLIGHT_BOOKING.APPROVAL_SUBMITTED_DESC');
    openModal(payload?: {
        title?: string;
        icon?: string;
        subtitle?: string;
        description?: string;
    }) {
        if (payload?.title)
            this.modalTitle.set(payload.title);
        if (payload?.icon)
            this.modalIcon.set(payload.icon);
        if (payload?.subtitle)
            this.modalSubtitle.set(payload.subtitle);
        if (payload?.description)
            this.modalDescription.set(payload.description);
        this.isOpen.set(true);
    }
    openBookingModal(payload?: {
        title?: string;
        icon?: string;
        subtitle?: string;
        description?: string;
    }) {
        if (payload?.title)
            this.modalTitle.set(payload.title);
        if (payload?.icon)
            this.modalIcon.set(payload.icon);
        if (payload?.subtitle)
            this.modalSubtitle.set(payload.subtitle);
        if (payload?.description)
            this.modalDescription.set(payload.description);
        this.isOpen.set(true);
    }
    openApprovalModal(payload?: {
        title?: string;
        icon?: string;
        subtitle?: string;
        description?: string;
    }) {
        if (payload?.title)
            this.approvalModalTitle.set(payload.title);
        if (payload?.icon)
            this.approvalModalIcon.set(payload.icon);
        if (payload?.subtitle)
            this.approvalModalSubtitle.set(payload.subtitle);
        if (payload?.description)
            this.approvalModalDescription.set(payload.description);
        this.isApprovalDialogOpen.set(true);
    }
    closeModal() {
        this.isOpen.set(false);
    }
    closeApprovalModal() {
        this.isApprovalDialogOpen.set(false);
    }
    updateBaseFare(fare: BaseFare): void {
        this.baseFare.set(fare);
    }
    updateOtherServices(services: OtherService[]): void {
        this.otherServices.set(services);
    }
    updateCurrency(currency: string): void {
        this.currency.set(currency);
    }
    resetFareSummary(): void {
        this.baseFare.set({});
        this.otherServices.set([]);
        this.discounts.set({ percentage: 0, amount: 0 });
    }
    startSessionCheck(): void {
        this.stopSessionCheck();
        this.sessionCheckInterval = setInterval(() => {
            this.checkSessionExpiration();
        }, 30000);
    }
    stopSessionCheck(): void {
        if (this.sessionCheckInterval) {
            clearInterval(this.sessionCheckInterval);
            this.sessionCheckInterval = null;
        }
    }
    private checkSessionExpiration(): void {
        if (this.storageService.isKeyExpired(this.BOOKING_STATE_KEY)) {
            this.isSessionExpired.set(true);
            this.stopSessionCheck();
        }
    }
    clearBookingSession(): void {
        const preservedBookingType = this.bookingState.bookingType();
        this.bookingState.clearStorage();
        this.bookingState.setBookingType(preservedBookingType);
        this.flightDetailsState.clearStorage();
        this.clearFareSummaryStorage();
        this.resetFareSummary();
        this.currency.set('SAR');
        this.currentStep.set(1);
        this.isSessionExpired.set(false);
        this.stopSessionCheck();
    }
    onSessionExpiredNewSearch(): void {
        this.clearBookingSession();
        this.isSessionExpired.set(false);
    }
    onSessionExpiredRefresh(): void {
        this.isSessionExpired.set(false);
        window.location.reload();
    }
}
