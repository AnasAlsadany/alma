import { Component, inject, OnInit, signal, computed, effect, untracked } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe, CommonModule } from '@angular/common';
import { BookingPageHeadComponent, BookingDetail } from '../../../../../../shared/components/booking-page-head/booking-page-head.component';
import { TabsComponent } from "src/app/feature/booking-trip/shared/ui/tabs/tabs.component";
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { BookingService, OtherService } from 'flight-booking/services/booking.service';
import { DialogComponent } from "src/app/feature/booking-trip/shared/ui/dialog/dialog.component";
import { InputTextComponent } from "shared/components/inputs";
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { DrawerComponent } from "src/app/feature/booking-trip/shared/ui/drawer/drawer.component";
import { FlightDetailsDrawerComponent } from "../../components/flight-details-drawer/flight-details-drawer.component";
import { BaggagePoliciesComponent } from "../../../../shared/business/step-trip-details-shared/baggage-policies/baggage-policies.component";
import { AddPreferencesDialogComponent } from "../../../../shared/business/step-trip-details-shared/add-preferences-dialog/add-preferences-dialog.component";
import { AddFrequentDialogFormComponent } from "../../../../shared/business/step-trip-details-shared/add-frequent-dialog-form/add-frequent-dialog-form.component";
import { ReviewDetailsDialogComponent } from "./review-details-dialog/review-details-dialog.component";
import { TravelarDetailsComponent } from "booking-trip-shared/business/travelar-details/travelar-details.component";
import { TravelerDetailsFormComponent } from 'src/app/feature/booking-trip/shared/business/traveler-details-form/traveler-details-form.component';
import { AuthService } from '../../../../../Auth/auth.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import { TripDetailsCardComponent } from 'booking-trip-shared/business/trip-details-card/trip-details-card.component';
import { FlightDetailsFacade } from '../../services/state/flight-details.facade';
import { BookingFacade } from '../../services/state/booking.facade';
import { FlightsSearchFacade } from '../../services/state/flights-search.facade';
import { FlightsOptionsFacade } from '../../services/state/flights-options.facade';
import { FlightDetails } from '../../services/models/flight-details.model';
import { SessionExpiredDialogComponent } from '../../components/session-expired-dialog/session-expired-dialog.component';
import { TravelerFormItem } from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import {
    flightTravelerRowToFormItem,
    flightTravelersDataToHotelTraveler,
} from '../../utils/mappers/flight-travelers-ui.mapper';
import { resolveIsInPolicy } from '../../../../utils/travel-policy.util';
export type ITripDetails = 'FLIGHT_BOOKING.TABS.OVERVIEW' | 'FLIGHT_BOOKING.TABS.BAGS' | 'FLIGHT_BOOKING.TABS.TRAVELER_DETAILS' | 'FLIGHT_BOOKING.TABS.PREFERENCES';
@Component({
    selector: 'app-step-trip-details',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        TranslateModule,
        BookingPageHeadComponent,
        TabsComponent,
        TripDetailsCardComponent,
        SelectInputComponent,
        DialogComponent,
        InputTextComponent,
        CustomBtnComponent,
        DrawerComponent,
        BaggagePoliciesComponent,
        AddPreferencesDialogComponent,
        AddFrequentDialogFormComponent,
        ReviewDetailsDialogComponent,
        TravelarDetailsComponent,
        TravelerDetailsFormComponent,
        FlightDetailsDrawerComponent,
    ],
    templateUrl: './step-trip-details.component.html',
    styleUrl: './step-trip-details.component.css'
})
export class StepTripDetailsComponent implements OnInit {
    router = inject(Router);
    route = inject(ActivatedRoute);
    routingUtil = inject(RoutingUtil);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    readonly bookingFacade = inject(BookingFacade);
    private readonly flightsSearchFacade = inject(FlightsSearchFacade);
    readonly flightsOptionsFacade = inject(FlightsOptionsFacade);
    private readonly authService = inject(AuthService);
    private readonly fb = inject(FormBuilder);
    private readonly datePipe = new DatePipe('en-US');
    readonly bookingService = inject(BookingService);
    bookingFor = signal<'Personal' | 'Business' | 'Guest' | 'LTA' | 'Direct'>('Business');
    flightType = signal<'One Way' | 'Round Trip' | 'Multi City'>('One Way');
    multiService = signal<boolean>(false);
    showBaggagePolicyDetails = signal(false);
    showFlightDetailsDrawer = signal(false);
    openUpdateNameDialog = signal(false);
    openUpdateName() {
        const currentTripName = this.bookingFacade.tripName();
        if (currentTripName) {
            this.tripForm.patchValue({ tripName: currentTripName });
        }
        else {
            const bookingDataTripName = this.bookingData().trip_name;
            if (bookingDataTripName) {
                this.tripForm.patchValue({ tripName: bookingDataTripName });
            }
        }
        this.openUpdateNameDialog.set(true);
    }
    openPreferencesDialog = signal(false);
    private currentTravelerIndexForPreferences = signal<number>(0);
    openPreferences(travelerIndex: number) {
        this.currentTravelerIndexForPreferences.set(travelerIndex);
        this.openPreferencesDialog.set(true);
    }
    openFrequentFlyerDialog = signal(false);
    private currentTravelerIndexForFrequentFlyer = signal<number>(0);
    openFrequentFlyer(travelerIndex: number) {
        this.currentTravelerIndexForFrequentFlyer.set(travelerIndex);
        this.openFrequentFlyerDialog.set(true);
    }
    onPreferencesSaved(data: {
        seatPreference: string;
        mealPreference: string;
    }): void {
        const travelerIndex = this.currentTravelerIndexForPreferences();
        const travelersBefore = this.bookingFacade.travelers();
        this.bookingFacade.updateTravelerPreferences(travelerIndex, {
            seat_preference: data.seatPreference,
            meal_preference: data.mealPreference
        });
        setTimeout(() => {
            const travelersAfter = this.bookingFacade.travelers();
            const updatedPreferences = travelersAfter[travelerIndex]?.preferences;
        }, 0);
        this.openPreferencesDialog.set(false);
    }
    onFrequentFlyerSaved(data: {
        airline: string;
        flyerNumber: string;
    }): void {
        const travelerIndex = this.currentTravelerIndexForFrequentFlyer();
        const airlines = this.frequentFlyerAirlines();
        const airline = airlines.find(a => a.code === data.airline ||
            a.id.toString() === data.airline ||
            a.name.toLowerCase() === data.airline.toLowerCase());
        let airlineId: number | undefined;
        if (airline?.id) {
            airlineId = airline.id;
        }
        else {
            const parsedId = Number(data.airline);
            if (!isNaN(parsedId) && parsedId > 0) {
                airlineId = parsedId;
            }
            else {
            }
        }
        if (airlineId) {
            const travelersBefore = this.bookingFacade.travelers();
            this.bookingFacade.updateTravelerPreferences(travelerIndex, {
                frequent_flyer_airline_id: airlineId,
                frequent_flyer_number: data.flyerNumber
            });
            setTimeout(() => {
                const travelersAfter = this.bookingFacade.travelers();
                const updatedPreferences = travelersAfter[travelerIndex]?.preferences;
            }, 0);
        }
        else {
        }
        this.openFrequentFlyerDialog.set(false);
    }
    getTravelerPreferences(travelerIndex: number) {
        const travelers = this.bookingFacade.travelers();
        const traveler = travelers[travelerIndex];
        return traveler?.preferences || {};
    }
    openFlightDetailsDrawer() {
        this.showFlightDetailsDrawer.set(true);
    }
    readonly flightDetails = this.flightDetailsFacade.flightDetails;
    readonly isLoadingFlightDetails = this.flightDetailsFacade.isLoading;
    readonly flightDetailsError = this.flightDetailsFacade.error;
    readonly selectedFlightId = this.flightDetailsFacade.selectedFlightId;
    readonly flightSegmentsForTabs = this.flightDetailsFacade.flightSegments;
    readonly selectedFlightDetails = this.flightDetailsFacade.selectedFlightDetails;
    readonly baggageOptions = this.flightDetailsFacade.baggageOptions;
    readonly mealOptions = this.flightDetailsFacade.mealOptions;
    readonly preferenceOptions = this.flightDetailsFacade.preferenceOptions;
    readonly frequentFlyerAirlines = computed(() => {
        const options = this.preferenceOptions();
        return options?.frequent_flyer?.airlines || [];
    });
    readonly seatPreferences = computed(() => {
        const options = this.preferenceOptions();
        return options?.seat_preferences || [];
    });
    readonly mealPreferences = computed(() => {
        const options = this.preferenceOptions();
        return options?.meal_preferences || [];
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
    readonly shouldShowRouteSelector = computed(() => {
        const segments = this.flightSegmentsForTabs();
        return segments.length > 1;
    });
    readonly currentSegmentIndex = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return 0;
        const segments = this.bookingFacade.segments();
        return segments.findIndex(seg => seg.flightTripId === selectedId);
    });
    readonly selectedSegmentIndex = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return 0;
        const segments = this.flightSegmentsForTabs();
        return segments.findIndex(seg => seg.flightId === selectedId);
    });
    readonly selectedFlightLabel = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return '';
        const segments = this.flightSegmentsForTabs();
        const segment = segments.find(s => s.flightId === selectedId);
        return segment?.label || '';
    });
    readonly transformedSelectedFlight = computed(() => {
        const details = this.selectedFlightDetails();
        if (!details)
            return null;
        const inPolicy = resolveIsInPolicy(details) ?? false;
        return {
            ...details,
            status: {
                isRefundable: details.refundable || false,
                inPolicy,
            },
            policy: details.policy ?? { is_in_policy: inPolicy },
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
                cabin: details.baggage_included || false,
                checked: details.baggage_included || false
            },
            destination: `${details.to_airport.city?.name || ''} (${details.to_airport.code || details.to_airport.iata_code || ''})`,
            logoUrl: details.airline.logo_url
        };
    });
    readonly transformedFlightSegments = computed(() => {
        return this.flightSegments().map(segment => {
            const inPolicy = resolveIsInPolicy(segment) ?? false;
            return {
            ...segment,
            status: {
                isRefundable: segment.refundable ?? false,
                inPolicy,
            },
            policy: segment.policy ?? { is_in_policy: inPolicy },
            airline: {
                ...segment.airline,
                logo: segment.airline.logo_url
            },
            departure: {
                location: {
                    city: segment.from_airport.city?.name || '',
                    code: segment.from_airport.code || segment.from_airport.iata_code || '',
                    airportName: segment.from_airport.name || '',
                    terminal: segment.departure_terminal || ''
                },
                time: segment.departure_time || ''
            },
            arrival: {
                location: {
                    city: segment.to_airport.city?.name || '',
                    code: segment.to_airport.code || segment.to_airport.iata_code || '',
                    airportName: segment.to_airport.name || '',
                    terminal: segment.arrival_terminal || ''
                },
                time: segment.arrival_time || ''
            },
            date: segment.available_from || segment.departure_time || '',
            duration: `${Math.floor(segment.duration_minutes / 60)}h ${segment.duration_minutes % 60}m`,
            type: segment.stops_text || 'Non Stop',
            baggage: {
                cabin: segment.baggage_included ?? false,
                checked: segment.baggage_included ?? false
            },
            destination: `${segment.to_airport.city?.name || ''} (${segment.to_airport.code || segment.to_airport.iata_code || ''})`,
            logoUrl: segment.airline.logo_url
        };
        });
    });
    readonly baggageSelectOptions = computed((): SelectOption[] => {
        const options = this.baggageOptions();
        if (!options)
            return [];
        const selectOptions: SelectOption[] = [];
        if (options.extra_options?.per_kg) {
            options.extra_options.per_kg.forEach(opt => {
                selectOptions.push({
                    value: `per_kg_${opt.id}`,
                    label: `${opt.quantity_kg} kg - ${opt.price} ${this.selectedFlightDetails()?.currency || 'SAR'}`
                });
            });
        }
        if (options.extra_options?.per_bag) {
            options.extra_options.per_bag.forEach(opt => {
                selectOptions.push({
                    value: `per_bag_${opt.id}`,
                    label: `${opt.quantity_bags} bag(s) - ${opt.price} ${this.selectedFlightDetails()?.currency || 'SAR'}`
                });
            });
        }
        return selectOptions;
    });
    readonly travelerIndices = computed(() => {
        const total = this.bookingFacade.totalTravelers();
        return Array.from({ length: total }, (_, i) => i);
    });

    /** Same pattern as train trip-details: one card per passenger with profile fields. */
    readonly flightTravelersFormItems = computed<TravelerFormItem[]>(() => {
        const rows = this.bookingFacade.travelers();
        const list = this.flightsOptionsFacade.travelersDataList();
        return rows.map((row) => {
            const api = list.find((t) => t.id === row.traveler_id);
            return flightTravelerRowToFormItem(row, api ?? null);
        });
    });

    readonly availableTravelersForFlight = computed<Traveler[]>(() =>
        this.flightsOptionsFacade.travelersDataList().map((t) => flightTravelersDataToHotelTraveler(t))
    );

    readonly travelersForDetailsLoading = computed(
        () => this.flightsOptionsFacade.travelersDataList().length === 0 && this.flightsOptionsFacade.isLoading()
    );

    onFlightTravelersDetailsChange(items: TravelerFormItem[]): void {
        this.bookingFacade.applyTripDetailsTravelerFormItems(items);
    }

    constructor() {
        effect(() => {
            const details = this.flightDetails();
            if (details) {
                untracked(() => {
                    this.bookingFacade.initializeSegmentsFromFlightDetails(details);
                });
            }
        });
        effect(() => {
            const tab = this.currentTab();
            this.scrollToSection(tab);
        });
        effect(() => {
            const tripType = this.tripType();
            if (tripType === 'round_trip') {
                this.flightType.set('Round Trip');
            }
            else if (tripType === 'multi_city') {
                this.flightType.set('Multi City');
            }
            else {
                this.flightType.set('One Way');
            }
        });
        effect(() => {
            const total = this.bookingFacade.totalTravelers();
            if (total > 0) {
                this.updateBaggageFormArray(total);
            }
        });
        this.initializeFareSummaryEffect();
        effect(() => {
            const price = this.insurancePrice();
            this.form.get('insurance.price')?.setValue(price, { emitEvent: false });
        });
        effect(() => {
            const segments = this.bookingFacade.segments();
            const insuranceState = this.bookingFacade.insurance();
            if (segments.length === 0) {
                return;
            }
            if (insuranceState && insuranceState.length > 0) {
                if (!this.insuranceEnabled()) {
                    this.insuranceEnabled.set(true);
                }
                return;
            }
            const flightDetails = this.flightDetailsFacade.getFlightDetails(segments[0].flightTripId);
            if (flightDetails?.insurance?.id && !this.insuranceEnabled()) {
                this.insuranceEnabled.set(true);
                this.form.get('insurance.enabled')?.setValue(true);
                const insuranceId = flightDetails.insurance.id;
                this.bookingFacade.updateInsurance([{
                        insurance_provider_id: insuranceId
                    }]);
            }
        });
        effect(() => {
            const flightDetails = this.flightDetails();
            if (!flightDetails)
                return;
            const currentTripName = untracked(() => this.bookingFacade.tripName());
            if (!currentTripName || currentTripName.trim() === '') {
                const routeTripName = this.getRouteTripName(flightDetails);
                if (routeTripName) {
                    untracked(() => {
                        this.bookingFacade.updateTripName(routeTripName);
                    });
                }
            }
        });
        this.form.valueChanges.subscribe(value => {
            this.formValue.set(value);
        });
        let isUpdatingFromState = false;
        this.form.get('baggage')?.valueChanges.subscribe(baggageArray => {
            if (isUpdatingFromState) {
                isUpdatingFromState = false;
                return;
            }
            if (Array.isArray(baggageArray)) {
                const selectedId = this.selectedFlightId();
                const segmentIndex = this.currentSegmentIndex();
                if (segmentIndex >= 0 && selectedId) {
                    const segment = this.bookingFacade.segments()[segmentIndex];
                    if (segment && segment.flightTripId === selectedId) {
                        let hasChanges = false;
                        baggageArray.forEach((baggageItem: any, travelerIndex: number) => {
                            if (baggageItem.baggageOption) {
                                let baggagePricingId: number | null = null;
                                if (baggageItem.baggageOption.startsWith('per_kg_')) {
                                    baggagePricingId = Number(baggageItem.baggageOption.replace('per_kg_', ''));
                                }
                                else if (baggageItem.baggageOption.startsWith('per_bag_')) {
                                    baggagePricingId = Number(baggageItem.baggageOption.replace('per_bag_', ''));
                                }
                                if (baggagePricingId) {
                                    const currentBaggage = segment.travelers[travelerIndex]?.baggage || [];
                                    const isAlreadySelected = currentBaggage.some(b => b.baggage_pricing_id === baggagePricingId);
                                    if (!isAlreadySelected) {
                                        this.updateTravelerBaggage(segmentIndex, travelerIndex, baggagePricingId);
                                        hasChanges = true;
                                    }
                                    else {
                                    }
                                }
                            }
                            else {
                                const currentBaggage = segment.travelers[travelerIndex]?.baggage || [];
                                if (currentBaggage.length > 0) {
                                    this.bookingFacade.updateTravelerBaggage(segmentIndex, travelerIndex, []);
                                    hasChanges = true;
                                }
                            }
                        });
                    }
                    else {
                    }
                }
                else {
                }
            }
        });
        let lastSyncedFlightId: number | null = null;
        effect(() => {
            const selectedId = this.selectedFlightId();
            const segmentIndex = this.currentSegmentIndex();
            if (!selectedId || segmentIndex < 0 || selectedId === lastSyncedFlightId) {
                return;
            }
            lastSyncedFlightId = selectedId;
            const segment = this.bookingFacade.segments()[segmentIndex];
            if (!segment)
                return;
            const baggageArray = this.baggageFormArray;
            isUpdatingFromState = true;
            baggageArray.controls.forEach((control) => {
                control.get('baggageOption')?.setValue('', { emitEvent: false });
            });
            segment.travelers.forEach((traveler, travelerIndex) => {
                const baggageControl = baggageArray.at(travelerIndex);
                if (!baggageControl)
                    return;
                if (traveler.baggage && traveler.baggage.length > 0) {
                    const firstBaggage = traveler.baggage[0];
                    const flightDetails = this.flightDetailsFacade.getFlightDetails(segment.flightTripId);
                    if (flightDetails?.baggage_options) {
                        const perKgOption = flightDetails.baggage_options.extra_options?.per_kg?.find(opt => opt.id === firstBaggage.baggage_pricing_id);
                        const perBagOption = flightDetails.baggage_options.extra_options?.per_bag?.find(opt => opt.id === firstBaggage.baggage_pricing_id);
                        const optionValue = perKgOption
                            ? `per_kg_${perKgOption.id}`
                            : perBagOption
                                ? `per_bag_${perBagOption.id}`
                                : '';
                        if (optionValue) {
                            baggageControl.get('baggageOption')?.setValue(optionValue, { emitEvent: false });
                        }
                    }
                }
            });
            setTimeout(() => {
                isUpdatingFromState = false;
            }, 0);
        });
        this.formValue.set(this.form.getRawValue());
    }
    ngOnInit(): void {
        if (this.flightsOptionsFacade.airports().length === 0) {
            this.flightsOptionsFacade.loadOptions();
        }
        this.flightsOptionsFacade.loadTravelers();
        this.bookingService.currentStep.set(1);
        const getFlightId = () => {
            const storedFlightId = this.selectedFlightId();
            if (storedFlightId) {
                return storedFlightId;
            }
            const currentId = this.route.snapshot.paramMap.get('id');
            if (currentId)
                return Number(currentId);
            const parentId = this.route.parent?.snapshot.paramMap.get('id');
            if (parentId)
                return Number(parentId);
            return null;
        };
        let flightId = getFlightId();
        if (flightId) {
            this.bookingFacade.initializeBooking(flightId, []);
        }
        this.route.paramMap.subscribe(paramMap => {
            const currentId = paramMap.get('id');
            if (currentId) {
                const id = Number(currentId);
                if (id !== flightId) {
                    flightId = id;
                    this.bookingFacade.initializeBooking(flightId, []);
                }
            }
        });
        this.route.parent?.paramMap.subscribe(paramMap => {
            const parentId = paramMap.get('id');
            if (parentId) {
                const id = Number(parentId);
                if (id !== flightId) {
                    flightId = id;
                    this.bookingFacade.initializeBooking(flightId, []);
                }
            }
        });
        const sessionTravelerCount = this.bookingFacade.totalTravelers();
        if (sessionTravelerCount > 0) {
            this.updateBaggageFormArray(sessionTravelerCount);
        }
        const section = this.route.snapshot.queryParamMap.get('section');
        if (section === 'traveler-details') {
            this.currentTab.set('FLIGHT_BOOKING.TABS.TRAVELER_DETAILS');
            if (this.route.snapshot.queryParamMap.get('edit') === 'true') {
                this.autoEditTraveler.set(true);
            }
            void this.router.navigate([], {
                relativeTo: this.route,
                queryParams: { section: null, edit: null },
                queryParamsHandling: 'merge',
                replaceUrl: true,
            });
        }
    }
    private getRouteTripName(details: any): string | null {
        if (!details)
            return null;
        const fromCity = details.from_airport?.city?.name || details.from_airport?.code || '';
        const toCity = details.to_airport?.city?.name || details.to_airport?.code || '';
        if (!fromCity || !toCity)
            return null;
        if (details.return_trip_id) {
            return `${fromCity} to ${toCity} (Round Trip)`;
        }
        else if (details.return_flight) {
            return `${fromCity} to ${toCity} (Round Trip)`;
        }
        if (details.child_segment_ids && details.child_segment_ids.length > 0) {
            const lastSegmentId = details.child_segment_ids[details.child_segment_ids.length - 1];
            const lastSegmentDetails = this.flightDetailsFacade.getFlightDetails(lastSegmentId);
            const lastCity = lastSegmentDetails?.to_airport?.city?.name || lastSegmentDetails?.to_airport?.code || toCity;
            return `${fromCity} to ${lastCity} (Multi City)`;
        }
        else if (details.child_segments) {
            let lastCity = toCity;
            let current = details.child_segments;
            while (current) {
                lastCity = current.to_airport?.city?.name || current.to_airport?.code || lastCity;
                current = current.child_segments;
            }
            return `${fromCity} to ${lastCity} (Multi City)`;
        }
        return `${fromCity} to ${toCity}`;
    }
    private updateBaggageFormArray(count: number): void {
        const baggageArray = this.form.get('baggage') as FormArray;
        while (baggageArray.length < count) {
            baggageArray.push(this.fb.group({
                route: ['OUTBOUND', Validators.required],
                travelerId: [baggageArray.length],
                baggageOption: ['', Validators.required],
            }));
        }
        while (baggageArray.length > count) {
            baggageArray.removeAt(baggageArray.length - 1);
        }
    }
    tripForm: FormGroup = this.fb.group({
        tripName: [null, [Validators.required]],
    });
    onSaveName() {
        if (this.tripForm.valid) {
            const tripName = this.tripForm.value.tripName?.trim();
            if (tripName) {
                this.bookingFacade.updateTripName(tripName);
                this.openUpdateNameDialog.set(false);
            }
        }
    }
    onCancel() {
        this.openUpdateNameDialog.set(false);
    }
    toggleInsurance() {
        this.insuranceEnabled.update(v => !v);
        this.form.get('insurance.enabled')?.setValue(this.insuranceEnabled());
        if (this.insuranceEnabled()) {
            const segments = this.bookingFacade.segments();
            if (segments.length > 0) {
                const flightDetails = this.flightDetailsFacade.getFlightDetails(segments[0].flightTripId);
                if (flightDetails?.insurance?.id) {
                    this.bookingFacade.updateInsurance([{
                            insurance_provider_id: flightDetails.insurance.id
                        }]);
                }
            }
        }
        else {
            this.bookingFacade.updateInsurance([]);
        }
    }
    readonly currentTab = signal<ITripDetails>('FLIGHT_BOOKING.TABS.OVERVIEW');
    readonly autoEditTraveler = signal(false);
    readonly tabs: ITripDetails[] = [
        'FLIGHT_BOOKING.TABS.OVERVIEW',
        'FLIGHT_BOOKING.TABS.BAGS',
        'FLIGHT_BOOKING.TABS.TRAVELER_DETAILS',
        'FLIGHT_BOOKING.TABS.PREFERENCES'
    ];
    private scrollToSection(tab: ITripDetails): void {
        setTimeout(() => {
            let sectionId = '';
            switch (tab) {
                case 'FLIGHT_BOOKING.TABS.OVERVIEW':
                    sectionId = 'overview-section';
                    break;
                case 'FLIGHT_BOOKING.TABS.BAGS':
                    sectionId = 'bags-section';
                    break;
                case 'FLIGHT_BOOKING.TABS.TRAVELER_DETAILS':
                    sectionId = 'traveler-details-section';
                    break;
                case 'FLIGHT_BOOKING.TABS.PREFERENCES':
                    sectionId = 'preferences-section';
                    break;
            }
            if (sectionId) {
                const element = document.getElementById(sectionId);
                if (element) {
                    element.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                        inline: 'nearest'
                    });
                }
            }
        }, 100);
    }
    readonly bookingDetails = computed((): BookingDetail[] => {
        const details = this.flightDetails();
        const rows = this.bookingFacade.travelers();
        const adults = rows.filter((r) => r.type === 'adult').length;
        const children = rows.filter((r) => r.type === 'child').length;
        const infants = rows.filter((r) => r.type === 'infant').length;
        if (!details) {
            return [
                { key: 'FLIGHT_BOOKING.DEPARTURE', value: '' },
                { key: 'FLIGHT_BOOKING.TRAVELER', value: '0' },
                { key: 'FLIGHT_BOOKING.CLASS', value: '' }
            ];
        }
        const departureDate = this.formatDate(details.available_from || details.departure_time);
        const travelerText = rows.length > 0
            ? `${adults} ${adults === 1 ? 'Adult' : 'Adults'}` +
                (children > 0 ? `, ${children} ${children === 1 ? 'Child' : 'Children'}` : '') +
                (infants > 0 ? `, ${infants} ${infants === 1 ? 'Infant' : 'Infants'}` : '')
            : '0 Travelers';
        return [
            { key: 'FLIGHT_BOOKING.DEPARTURE', value: departureDate },
            { key: 'FLIGHT_BOOKING.TRAVELER', value: travelerText },
            { key: 'FLIGHT_BOOKING.CLASS', value: details.class || 'economy' }
        ];
    });
    readonly bookingData = computed(() => {
        const details = this.flightDetails();
        if (!details) {
            return {
                trip_name: '',
                status: 'Pending Approval',
                supplier_name: '',
                booking_type: 'personal',
                service_reference: '',
                is_refundable: false,
                details: {
                    airline: '',
                    flight_number: '',
                    departure_date: '',
                    return_date: '',
                    from: '',
                    to: '',
                    duration: '',
                    stops: '',
                    aircraft_type: '',
                    fare_class: '',
                    cabin_class: '',
                    baggage: false,
                    last_ticket_date: '',
                    policy_status: { in_policy: false }
                }
            };
        }
        const departureDate = this.formatDate(details.available_from || details.departure_time);
        const returnDate = details.return_flight ? this.formatDate(details.return_flight.available_from || details.return_flight.departure_time) : '';
        return {
            trip_name: `${details.from_airport.city.name} to ${details.to_airport.city.name}`,
            status: 'Pending Approval',
            supplier_name: details.airline.name,
            booking_type: 'personal',
            service_reference: 'PNR12345',
            is_refundable: details.refundable,
            details: {
                airline: details.airline.name,
                flight_number: details.flight_number,
                departure_date: departureDate,
                return_date: returnDate,
                from: details.from_airport.code || details.from_airport.city.name,
                to: details.to_airport.code || details.to_airport.city.name,
                duration: `${Math.floor(details.duration_minutes / 60)}h ${details.duration_minutes % 60}m`,
                stops: details.stops_text,
                aircraft_type: details.aircraft_type,
                fare_class: 'Flex',
                cabin_class: details.class,
                baggage: details.baggage_included,
                last_ticket_date: details.available_to || details.available_from || '',
                policy_status: { in_policy: resolveIsInPolicy(details) ?? false }
            }
        };
    });
    readonly action = 'FLIGHT_BOOKING.SHARE';
    readonly isCorporateOrStaff = computed(() => {
        const user = this.authService.getCurrentUser();
        if (!user?.role)
            return false;
        const role = user.role.toLowerCase();
        return role === 'corporate_admin' || role === 'employee';
    });
    readonly isPersonalBooking = computed(() => {
        return this.bookingData().booking_type === 'Direct';
    });
    readonly shouldShowPersonalSection = computed(() => {
        return this.isCorporateOrStaff() && this.isPersonalBooking();
    });
    readonly selectedRoute = signal<'OUTBOUND' | 'RETURN'>('OUTBOUND');
    readonly selectedDocType = signal<'PASSPORT' | 'IQAMA'>('PASSPORT');
    readonly insuranceEnabled = signal(false);
    readonly insurancePrice = computed(() => {
        const segments = this.bookingFacade.segments();
        if (segments.length === 0)
            return 0;
        const firstSegmentFlightId = segments[0].flightTripId;
        const flightDetails = this.flightDetailsFacade.getFlightDetails(firstSegmentFlightId);
        if (flightDetails?.insurance?.price) {
            const totalTravelers = segments[0].travelers.length;
            return flightDetails.insurance.price * totalTravelers;
        }
        return 0;
    });
    readonly insurancePriceFormatted = computed(() => {
        const price = this.insurancePrice();
        const currency = this.fareCurrency();
        return price > 0 ? `${currency} ${price}` : `${currency} 0`;
    });
    form: FormGroup = this.fb.group({
        baggage: this.fb.array([]),
        traveler: this.fb.group({
            documentType: ['PASSPORT', Validators.required],
            documentId: ['', Validators.required],
        }),
        insurance: this.fb.group({
            enabled: [true],
            price: [0],
        }),
        preferences: this.fb.group({
            frequentFlyer: [''],
            seatPreference: [''],
            mealPreference: [''],
        }),
    });
    readonly formValue = signal<any>({});
    get baggageFormArray(): FormArray {
        return this.form.get('baggage') as FormArray;
    }
    getBaggageFormGroup(index: number): FormGroup {
        return this.baggageFormArray.at(index) as FormGroup;
    }
    get travelerForm(): FormGroup {
        return this.form.get('traveler') as FormGroup;
    }
    get insuranceForm(): FormGroup {
        return this.form.get('insurance') as FormGroup;
    }
    get preferencesForm(): FormGroup {
        return this.form.get('preferences') as FormGroup;
    }
    selectRoute(route: 'OUTBOUND' | 'RETURN', travelerIndex: number) {
        this.selectedRoute.set(route);
        const baggageGroup = this.getBaggageFormGroup(travelerIndex);
        baggageGroup?.get('route')?.setValue(route);
    }
    selectFlightTab(flightId: number): void {
        this.flightDetailsFacade.selectFlight(flightId);
    }
    updateTravelerBaggage(segmentIndex: number, travelerIndex: number, baggagePricingId: number): void {
        const baggage = [{ baggage_pricing_id: baggagePricingId }];
        this.bookingFacade.updateTravelerBaggage(segmentIndex, travelerIndex, baggage);
    }
    toggleTravelerBaggage(segmentIndex: number, travelerIndex: number, baggagePricingId: number): void {
        const segment = this.bookingFacade.segments()[segmentIndex];
        if (!segment)
            return;
        const traveler = segment.travelers[travelerIndex];
        if (!traveler)
            return;
        const currentBaggage = traveler.baggage || [];
        const isSelected = currentBaggage.some(b => b.baggage_pricing_id === baggagePricingId);
        if (isSelected) {
            const updatedBaggage = currentBaggage.filter(b => b.baggage_pricing_id !== baggagePricingId);
            this.bookingFacade.updateTravelerBaggage(segmentIndex, travelerIndex, updatedBaggage);
        }
        else {
            const updatedBaggage = [...currentBaggage, { baggage_pricing_id: baggagePricingId }];
            this.bookingFacade.updateTravelerBaggage(segmentIndex, travelerIndex, updatedBaggage);
        }
    }
    isBaggageSelected(segmentIndex: number, travelerIndex: number, baggagePricingId: number): boolean {
        const segment = this.bookingFacade.segments()[segmentIndex];
        if (!segment)
            return false;
        const traveler = segment.travelers[travelerIndex];
        if (!traveler)
            return false;
        return (traveler.baggage || []).some(b => b.baggage_pricing_id === baggagePricingId);
    }
    getBaggageOptionsForSegment(segmentIndex: number): Array<{
        value: string;
        label: string;
        baggageId: number;
    }> {
        return this.bookingFacade.getBaggageOptionsForSegment(segmentIndex);
    }
    getFlightDisplayName(segment: FlightDetails): string {
        return `${segment.from_airport.city.name} → ${segment.to_airport.city.name}`;
    }
    formatDate(dateValue: string | Date | null | undefined): string {
        if (!dateValue)
            return '';
        const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
        if (!(date instanceof Date) || isNaN(date.getTime()))
            return '';
        return this.datePipe.transform(date, 'EEEE, dd MMMM yyyy') || '';
    }
    selectDocType(type: 'PASSPORT' | 'IQAMA') {
        this.selectedDocType.set(type);
        this.form.get('traveler.documentType')?.setValue(type);
    }
    checkRadioInput(radioInput: HTMLInputElement, docType: 'PASSPORT' | 'IQAMA'): void {
        if (radioInput && !radioInput.checked) {
            radioInput.checked = true;
            this.selectDocType(docType);
        }
    }
    submit() {
        if (this.form.invalid)
            return;
        const payload = this.form.getRawValue();
    }
    onContinue() {
        this.bookingService.isOpenReviewDetails.set(true);
    }
    readonly calculatedBaseFare = this.bookingFacade.baseFare;
    readonly calculatedOtherServices = this.bookingFacade.otherServices;
    readonly fareCurrency = this.bookingFacade.currency;
    private initializeFareSummaryEffect() {
        effect(() => {
            const segments = this.bookingFacade.segments();
            const baseFare = this.calculatedBaseFare();
            const otherServices = this.calculatedOtherServices();
            const currency = this.fareCurrency();
            void this.bookingFacade.insurance();
            const cache = this.flightDetailsFacade.flightDetailsCache();
            const hasFlightDetailsInCache = segments.length > 0 &&
                segments.some(s => cache.has(s.flightTripId));
            if (hasFlightDetailsInCache) {
                this.bookingService.updateBaseFare(baseFare);
                this.bookingService.updateOtherServices(otherServices);
                this.bookingService.updateCurrency(currency);
            }
        });
    }
    onclickNavigate(): void {
        this.bookingService.isOpenReviewDetails.set(false);
        this.bookingService.currentStep.set(2);
        void this.router.navigate(['../seats'], {
            relativeTo: this.route,
            queryParamsHandling: 'merge',
        });
    }
    goBack() {
        this.routingUtil.navigate('flights/list');
    }
    /**
     * Review-details API: prefer first passenger with `traveler_type` user/staff (not family_member),
     * so GET /api/travelers/details uses `traveler_type=user` when the booker is in the list.
     */
    getFirstTravelerId(): number | null {
        const travelers = this.bookingFacade.travelers();
        const firstUserRow = travelers.find(
            (t) => (t.traveler_id ?? 0) > 0 && t.traveler_type !== 'family_member',
        );
        if (firstUserRow?.traveler_id) {
            return firstUserRow.traveler_id;
        }
        const criteria = this.flightsSearchFacade.criteria();
        const bookingForId = criteria?.booking_for;
        if (bookingForId) {
            const traveler = this.flightsOptionsFacade.getTravelerById(bookingForId);
            if (traveler && (traveler.type === 'user' || traveler.type === 'staff')) {
                return traveler.id;
            }
        }
        const firstWithId = travelers.find((t) => (t.traveler_id ?? 0) > 0);
        if (firstWithId?.traveler_id) {
            return firstWithId.traveler_id;
        }
        if (bookingForId) {
            const traveler = this.flightsOptionsFacade.getTravelerById(bookingForId);
            return traveler?.id ?? null;
        }
        return null;
    }
    getFirstTravelerType(): 'user' | 'family_member' {
        const id = this.getFirstTravelerId();
        if (id != null && id > 0) {
            return this.flightsOptionsFacade.resolveTravelerDetailsType(id);
        }
        return 'user';
    }
}
