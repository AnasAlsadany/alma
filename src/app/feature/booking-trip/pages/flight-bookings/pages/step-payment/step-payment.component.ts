import { BookingService } from 'flight-booking/services/booking.service';
import { Component, inject, OnInit, AfterViewInit, OnDestroy, signal, ViewChild, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingPageHeadComponent } from "shared/components/booking-page-head/booking-page-head.component";
import { ServiceBookingCardComponent } from "shared/components/cards/service-booking-card/service-booking-card.component";
import { CompanyBillingDetailsFormComponent } from "shared/components/cards/company-billing-details-form/company-billing-details-form.component";
import {
    CompanyBillingPrefill,
    mapBillingEntityToPrefill,
} from "shared/components/cards/company-billing-details-form/company-billing-details.model";
import { AdditionalBookingInformationFormComponent } from "shared/components/cards/additional-booking-information-form/additional-booking-information-form.component";
import { ApprovalRequiredFormComponent } from "shared/components/cards/approval-required-form/approval-required-form.component";
import { PaymentOptionsCardComponent } from "shared/components/cards/payment-options-card/payment-options-card.component";
import { HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { TripDetailsCardComponent } from "../../../../shared/business/trip-details-card/trip-details-card.component";
import { LineDetailsCardComponent } from "shared/components/cards/line-details-card/line-details-card.component";
import { BookingSuccessModalComponent } from "src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component";
import { FlightDetailsFacade } from '../../services/state/flight-details.facade';
import { FlightDetails } from '../../services/models/flight-details.model';
import { BookingFacade } from '../../services/state/booking.facade';
import { FlightsOptionsFacade } from '../../services/state/flights-options.facade';
@Component({
    selector: 'app-step-payment',
    standalone: true,
    imports: [ReactiveFormsModule, TranslateModule, BookingPageHeadComponent, PaymentOptionsCardComponent, TranslateModule, TripDetailsCardComponent, LineDetailsCardComponent, BookingSuccessModalComponent, CompanyBillingDetailsFormComponent],
    templateUrl: './step-payment.component.html',
    styleUrl: './step-payment.component.css'
})
export class StepPaymentComponent implements OnInit, AfterViewInit, OnDestroy {
    route: ActivatedRoute = inject(ActivatedRoute);
    router: Router = inject(Router);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    private readonly bookingFacade = inject(BookingFacade);
    private readonly flightsOptionsFacade = inject(FlightsOptionsFacade);
    private readonly toastr = inject(ToastrService);
    private billingFormSubscription?: Subscription;
    useCorporateWallet = signal<boolean>(false);
    readonly useAmazonPay = this.bookingFacade.useAmazonPay;
    billingDetailsForm?: FormGroup;
    additionalTrNumberForm?: FormGroup;
    approvalRequiredForm?: FormGroup;
    @ViewChild(CompanyBillingDetailsFormComponent)
    billingFormComp?: CompanyBillingDetailsFormComponent;
    @ViewChild(AdditionalBookingInformationFormComponent)
    additionalFormComp?: AdditionalBookingInformationFormComponent;
    @ViewChild(ApprovalRequiredFormComponent)
    approvalFormComp?: ApprovalRequiredFormComponent;
    constructor(private http: HttpClient, private translat: TranslateService) { }
    BookingService = inject(BookingService);
    readonly flightDetails = this.flightDetailsFacade.flightDetails;
    readonly isLoading = this.flightDetailsFacade.isLoading;
    readonly tripNameSignal = this.bookingFacade.tripName;
    readonly bookingData = computed(() => {
        const tripName = this.tripNameSignal();
        const details = this.flightDetails();
        const firstSegment = this.flightSegments()[0];
        return {
            trip_name: tripName || (firstSegment
                ? `${firstSegment.from_airport.city?.name || firstSegment.from_airport.code} to ${firstSegment.to_airport.city?.name || firstSegment.to_airport.code}`
                : ''),
            status: 'Pending Approval',
            traveler_name: this.travelerLineDetails(),
            booking_type: this.bookingFacade.bookingType() || 'personal',
        };
    });
    readonly travelerLineDetails = computed(() => {
        const root = this.bookingFacade.travelers();
        const ids = root
            .map((traveler) => traveler.traveler_id)
            .filter((id): id is number => id != null && id > 0);
        const namesFromApi = ids
            .map((id) => this.flightsOptionsFacade.getTravelerById(id)?.name?.trim() ?? '')
            .filter(Boolean);
        if (namesFromApi.length > 0) {
            return namesFromApi.join(', ');
        }
        const localNames = root
            .map((traveler) => [traveler.firstName, traveler.lastName].filter(Boolean).join(' ').trim())
            .filter(Boolean);
        if (localNames.length > 0) {
            return localNames.join(', ');
        }
        const emails = root.map((traveler) => traveler.email?.trim()).filter((email): email is string => !!email);
        return emails.join(', ');
    });
    readonly aggregatedFareSummary = computed(() => {
        const baseFare = this.BookingService.baseFare();
        const otherServices = this.BookingService.otherServices();
        const currency = this.BookingService.currency();
        const filteredBaseFare: {
            [key: string]: number;
        } = {};
        Object.keys(baseFare).forEach(key => {
            const value = baseFare[key];
            if (value !== undefined && value !== null) {
                filteredBaseFare[key] = value;
            }
        });
        return {
            baseFare: filteredBaseFare,
            otherServices: [...otherServices],
            taxesAndFees: 0,
            platformFees: 0,
            currency: currency || 'SAR'
        };
    });
    readonly tripType = computed(() => {
        const details = this.flightDetails();
        if (!details)
            return 'one_way';
        if (details.return_trip_id)
            return 'round_trip';
        if (details.return_flight)
            return 'round_trip';
        if (details.child_segment_ids && details.child_segment_ids.length > 0)
            return 'multi_city';
        if (details.child_segments)
            return 'multi_city';
        return 'one_way';
    });
    readonly flightType = computed(() => {
        const tripType = this.tripType();
        if (tripType === 'round_trip')
            return 'Round Trip';
        if (tripType === 'multi_city')
            return 'Multi City';
        return 'One Way';
    });
    readonly flightSegments = computed(() => {
        const details = this.flightDetails();
        if (!details)
            return [];
        const segments: FlightDetails[] = [details];
        if (details.return_trip_id) {
            const returnFlightDetails = this.flightDetailsFacade.getFlightDetails(details.return_trip_id);
            if (returnFlightDetails) {
                segments.push(returnFlightDetails);
            }
            else if (details.return_segment) {
                segments.push(details.return_segment as FlightDetails);
            }
        }
        else if (details.return_flight) {
            segments.push(details.return_flight);
        }
        if (details.child_segment_ids && details.child_segment_ids.length > 0) {
            details.child_segment_ids.forEach((segmentId) => {
                const segmentDetails = this.flightDetailsFacade.getFlightDetails(segmentId);
                if (segmentDetails) {
                    segments.push(segmentDetails);
                }
            });
        }
        else if (details.child_segments) {
            let current: FlightDetails | undefined = details.child_segments;
            while (current) {
                segments.push(current);
                current = current.child_segments;
            }
        }
        return segments;
    });
    readonly transformedFlightSegments = computed(() => {
        return this.flightSegments()
            .map(segment => this.transformFlightDetails(segment))
            .filter((segment): segment is NonNullable<typeof segment> => segment !== null);
    });
    private transformFlightDetails(details: FlightDetails | null | undefined) {
        if (!details)
            return null;
        return {
            ...details,
            id: details.id,
            status: {
                isRefundable: details.refundable ?? false,
                inPolicy: details.in_policy ?? false
            },
            airline: {
                ...details.airline,
                logo: details.airline.logo_url
            },
            departure: {
                location: {
                    city: details.from_airport.city?.name || '',
                    code: details.from_airport.code || details.from_airport.iata_code || '',
                    airportName: details.from_airport.name || '',
                    terminal: details.departure_terminal || ''
                },
                time: details.departure_time || ''
            },
            arrival: {
                location: {
                    city: details.to_airport.city?.name || '',
                    code: details.to_airport.code || details.to_airport.iata_code || '',
                    airportName: details.to_airport.name || '',
                    terminal: details.arrival_terminal || ''
                },
                time: details.arrival_time || ''
            },
            date: details.available_from || details.departure_time || '',
            duration: `${Math.floor((details.duration_minutes || 0) / 60)}h ${(details.duration_minutes || 0) % 60}m`,
            type: details.stops_text || 'Non Stop',
            baggage: {
                cabin: details.baggage_included ?? false,
                checked: details.baggage_included ?? false
            },
            destination: `${details.to_airport.city?.name || ''} (${details.to_airport.code || details.to_airport.iata_code || ''})`,
            logoUrl: details.airline.logo_url
        };
    }
    readonly bookingDetails = computed((): any[] => {
        const details = this.flightDetails();
        if (!details)
            return [];
        const firstSegment = this.flightSegments()[0];
        if (!firstSegment)
            return [];
        return [
            {
                key: 'FLIGHT_BOOKING.DEPARTURE',
                value: firstSegment.departure_time
                    ? new Date(firstSegment.departure_time).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                    : ''
            },
            {
                key: 'FLIGHT_BOOKING.TRAVELER',
                value: '1 Adult'
            },
            {
                key: 'FLIGHT_BOOKING.CLASS',
                value: firstSegment.class || ''
            }
        ];
    });
    readonly bookingDataComputed = computed(() => {
        const tripName = this.tripNameSignal();
        const details = this.flightDetails();
        const firstSegment = this.flightSegments()[0];
        return {
            trip_name: tripName || (firstSegment
                ? `${firstSegment.from_airport.city?.name || firstSegment.from_airport.code} to ${firstSegment.to_airport.city?.name || firstSegment.to_airport.code}`
                : ''),
            status: 'Pending Approval',
            traveler_name: '',
            booking_type: 'personal',
        };
    });
    readonly billingPrefill = computed<CompanyBillingPrefill | null>(() =>
        mapBillingEntityToPrefill(this.flightDetails()?.billing_entity),
    );
    readonly seatAndMealDetails = computed(() => {
        const segments = this.bookingFacade.segments();
        const cache = this.flightDetailsFacade.flightDetailsCache();
        if (!segments || segments.length === 0) {
            return this.translat.instant('FLIGHT_BOOKING.DEPARTURE_SEAT_MEAL_DESC');
        }
        const details: string[] = [];
        segments.forEach((segment, segmentIndex) => {
            const flightDetails = cache.get(segment.flightTripId);
            if (!flightDetails) {
                return;
            }
            let segmentLabel = '';
            if (segmentIndex === 0) {
                segmentLabel = this.translat.instant('FLIGHT_BOOKING.DEPARTURE');
            } else if (segmentIndex === 1 && this.flightType() === 'Round Trip') {
                segmentLabel = this.translat.instant('FLIGHT_BOOKING.RETURN');
            } else {
                segmentLabel = `${this.translat.instant('FLIGHT_BOOKING.SEGMENT')} ${segmentIndex + 1}`;
            }
            const seatNumbers = new Set<string>();
            segment.travelers.forEach((traveler) => {
                if (traveler.seatId && flightDetails.seat_map) {
                    const seat = flightDetails.seat_map.seats.find(s => s.id === traveler.seatId);
                    if (seat) {
                        seatNumbers.add(seat.seat_number);
                    }
                }
            });
            const mealNames = new Set<string>();
            segment.travelers.forEach((traveler) => {
                if (traveler.meals?.length && flightDetails.meal_options) {
                    traveler.meals.forEach((line) => {
                        if (line.units <= 0) {
                            return;
                        }
                        const meal = flightDetails.meal_options?.find(m => m.id === line.meal_option_id);
                        if (meal?.name) {
                            mealNames.add(line.units > 1 ? `${meal.name} (×${line.units})` : meal.name);
                        }
                    });
                }
            });
            const segmentDetails: string[] = [];
            if (seatNumbers.size > 0) {
                const seatsText = Array.from(seatNumbers).sort().join(', ');
                const seatsLabel = this.translat.instant('FLIGHT_BOOKING.SEATS');
                segmentDetails.push(`${segmentLabel}: ${seatsLabel} ${seatsText}`);
            }
            if (mealNames.size > 0) {
                const mealsText = Array.from(mealNames).join(', ');
                const mealsLabel = this.translat.instant('FLIGHT_BOOKING.MEALS');
                segmentDetails.push(`${mealsLabel}: ${mealsText}`);
            }
            if (segmentDetails.length > 0) {
                details.push(segmentDetails.join(' | '));
            }
        });
        if (details.length === 0) {
            return this.translat.instant('FLIGHT_BOOKING.DEPARTURE_SEAT_MEAL_DESC');
        }
        return details.join(' • ');
    });
    ngOnInit(): void {
        this.BookingService.currentStep.set(4);
        this.flightsOptionsFacade.ensureTravelersLoaded();
    }
    ngAfterViewInit(): void {
        this.subscribeToBillingFormChanges();
    }
    ngOnDestroy(): void {
        this.billingFormSubscription?.unsubscribe();
    }
    private subscribeToBillingFormChanges(): void {
        setTimeout(() => {
            const billingForm = this.billingFormComp?.form;
            if (!billingForm) {
                return;
            }
            this.billingFormSubscription = billingForm.valueChanges
                .pipe(debounceTime(100))
                .subscribe(() => this.syncBillingToFacade());
            this.syncBillingToFacade();
        }, 100);
    }
    private syncBillingToFacade(): void {
        const value = this.billingFormComp?.getFormValue();
        if (!value) {
            return;
        }
        this.bookingFacade.updateReasonForTravel(value.reasonForTravel ?? '');
        this.bookingFacade.updateTravelRemarks(value.travelerRemarks ?? '');
        this.bookingFacade.updateBillToClient(value.billToClient ?? false);
    }
    private formatAmadeusDateTime(dateTime: string): string {
        if (!dateTime)
            return '';
        try {
            const date = new Date(dateTime);
            const days = [
                'Sunday',
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday',
            ];
            const months = [
                'January',
                'February',
                'March',
                'April',
                'May',
                'June',
                'July',
                'August',
                'September',
                'October',
                'November',
                'December',
            ];
            const dayName = days[date.getDay()];
            const day = date.getDate();
            const month = months[date.getMonth()];
            const year = date.getFullYear();
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `${dayName}, ${day} ${month} ${year}, ${hours}:${minutes}`;
        }
        catch {
            return dateTime;
        }
    }
    private formatDuration(duration: string): string {
        if (!duration)
            return '';
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
        if (match) {
            const hours = match[1] || '0';
            const minutes = match[2] || '0';
            return `${hours}h ${minutes}m`;
        }
        return duration;
    }
    private getAircraftName(code: string): string {
        const aircraftMap: {
            [key: string]: string;
        } = {
            '737': 'Boeing 737',
            '777': 'Boeing 777',
            '787': 'Boeing 787',
            '320': 'Airbus A320',
            '330': 'Airbus A330',
            '350': 'Airbus A350',
            '380': 'Airbus A380',
        };
        return aircraftMap[code] || `Aircraft ${code}`;
    }
    onApprove(): void {
    }
    onBook(): void {
        const billingForm = this.billingFormComp?.form;
        const additionalForm = this.additionalFormComp?.form;
        const approvalForm = this.approvalFormComp?.form;
        if (!billingForm || !additionalForm || !approvalForm) {
            return;
        }
        billingForm.markAllAsTouched();
        additionalForm.markAllAsTouched();
        approvalForm.markAllAsTouched();
        if (billingForm.invalid || additionalForm.invalid) {
            return;
        }
        const paymentData = this.getPaymentData();
        if (!paymentData) {
            return;
        }
        if (paymentData.payment_method === 'wallet') {
            this.bookingFacade.updatePaymentMethod('wallet');
            this.bookingFacade.setUseAmazonPay(false);
        } else {
            this.bookingFacade.setUseAmazonPay(true);
        }
        const bookingPayload = this.bookingFacade.buildBookingPayload();
        const flightDetails = this.flightDetails();
        const tripId = flightDetails?.id || this.flightDetailsFacade.selectedFlightId() || null;
        const payload = {
            trip_id: tripId,
            billing_details: this.billingFormComp?.getFormValue() ?? billingForm.value,
            additional_tr_number: additionalForm.value,
            approval_required: approvalForm.value,
            booking: bookingPayload
        };
        this.bookingFacade.submitBooking().subscribe({
            next: (response: any) => {
                const isSuccess = response?.status === true || response?.success === true;
                if (isSuccess) {
                    this.toastr.success(this.translat.instant('FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED') || 'Booking successfully completed!', '', { timeOut: 5000 });
                    if (this.BookingService.isApprovalRequired()) {
                        this.BookingService.openApprovalModal({
                            title: 'Trip Request ',
                            icon: '/assets/icons/rihgt.svg',
                            subtitle: 'Trip Request Successfully Sent!',
                            description: 'We\'ve received your flight booking request and are currently reviewing it. Once your request is approved, you\'ll be able to proceed with booking your flight seamlessly.',
                        });
                    }
                    else {
                        this.BookingService.openBookingModal({
                            title: 'FLIGHT_BOOKING.BOOKING_COMPLETED',
                            subtitle: 'FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
                            description: 'FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC',
                        });
                    }
                }
                else {
                    const errorMsg = response?.message || this.translat.instant('FLIGHT_BOOKING.BOOKING_FAILED') || 'Booking failed. Please try again.';
                    this.toastr.error(errorMsg, '', { timeOut: 5000 });
                }
            },
            error: (error: any) => {
                const errorMsg = error?.error?.message || error?.message || this.translat.instant('FLIGHT_BOOKING.BOOKING_ERROR') || 'An error occurred while processing your booking.';
                this.toastr.error(errorMsg, '', { timeOut: 5000 });
            }
        });
    }
    openDialog() {
        this.BookingService.isOpen.set(true);
    }
    closeDialog() {
        this.BookingService.isOpen.set(false);
    }
    onCorporateWalletChange(checked: boolean): void {
        this.useCorporateWallet.set(checked);
        if (checked) {
            this.bookingFacade.setUseAmazonPay(false);
            this.bookingFacade.updatePaymentMethod('wallet');
        } else if (!this.bookingFacade.useAmazonPay()) {
            this.bookingFacade.updatePaymentMethod(null);
        }
    }
    onAmazonPayChange(checked: boolean): void {
        this.bookingFacade.setUseAmazonPay(checked);
        if (checked) {
            this.useCorporateWallet.set(false);
        }
    }
    private getPaymentData(): { payment_method: 'wallet' | 'amazon' } | null {
        if (this.bookingFacade.useAmazonPay()) {
            return { payment_method: 'amazon' };
        }
        if (this.useCorporateWallet()) {
            return { payment_method: 'wallet' };
        }
        return null;
    }
}
