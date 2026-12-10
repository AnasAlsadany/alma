import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { BookingDetail, BookingPageHeadComponent } from "shared/components/booking-page-head/booking-page-head.component";
import { LineDetailsCardComponent } from "shared/components/cards/line-details-card/line-details-card.component";
import { TripDetailsCardComponent } from "../../../../shared/business/trip-details-card/trip-details-card.component";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { StepConformationMultiServiceCardComponent } from "../../../../shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component";
import { NoPolicyCorpStaffPaymentComponent } from "booking-trip-shared/business/no-policy-corp-staff-payment/no-policy-corp-staff-payment.component";
import { PaymentOptionsCardComponent } from "shared/components/cards/payment-options-card/payment-options-card.component";
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { FlightDetailsFacade } from '../../services/state/flight-details.facade';
import { FlightDetails } from '../../services/models/flight-details.model';
import { BookingFacade } from '../../services/state/booking.facade';
import { FlightsOptionsFacade } from '../../services/state/flights-options.facade';
import { RoutingUtil } from '../../../../utils/routing.util';
@Component({
    selector: 'app-step-confirmation',
    standalone: true,
    templateUrl: './step-confirmation.component.html',
    styleUrls: ['./step-confirmation.component.css'],
    imports: [BookingPageHeadComponent, LineDetailsCardComponent, TripDetailsCardComponent, TranslateModule, NoPolicyCorpStaffPaymentComponent, PaymentOptionsCardComponent]
})
export class StepConfirmationComponent implements OnInit {
    bookingService = inject(BookingService);
    private authService = inject(AuthService);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    private readonly bookingFacade = inject(BookingFacade);
    private readonly flightsOptionsFacade = inject(FlightsOptionsFacade);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly routingUtil = inject(RoutingUtil);
    private readonly translate = inject(TranslateService);
    readonly bookingFor = computed(() => {
        const bookingType = this.bookingFacade.bookingType();
        switch (bookingType) {
            case 'personal': return 'Personal';
            case 'business': return 'Business';
            case 'guest': return 'Guest';
            case 'lta': return 'LTA';
            case 'direct': return 'Direct';
            default: return 'Business';
        }
    });
    readonly outOfPolicy = computed(() => {
        return false;
    });
    isCorporateOrStaff = computed(() => {
        const user = this.authService.getCurrentUser();
        if (!user?.role)
            return false;
        const role = user.role.toLowerCase();
        return role === 'corporate_admin' || role === 'employee';
    });
    shouldShowPersonalSection = computed(() => {
        return this.isCorporateOrStaff();
    });
    readonly flightDetails = this.flightDetailsFacade.flightDetails;
    readonly isLoading = this.flightDetailsFacade.isLoading;
    readonly tripName = this.bookingFacade.tripName;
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
    readonly bookingDetails = computed((): BookingDetail[] => {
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
    readonly bookingData = computed(() => {
        const tripName = this.tripName();
        const details = this.flightDetails();
        const firstSegment = this.flightSegments()[0];
        return {
            trip_name: tripName || (firstSegment
                ? `${firstSegment.from_airport.city?.name || firstSegment.from_airport.code} to ${firstSegment.to_airport.city?.name || firstSegment.to_airport.code}`
                : ''),
            status: 'Pending Approval',
            traveler_name: this.travelerLineDetails(),
            booking_type: 'personal',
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
    readonly action = 'FLIGHT_BOOKING.DELETE_TRIP';
    readonly seatAndMealDetails = computed(() => {
        const segments = this.bookingFacade.segments();
        const cache = this.flightDetailsFacade.flightDetailsCache();
        if (!segments || segments.length === 0) {
            return this.translate.instant('FLIGHT_BOOKING.DEPARTURE_SEAT_MEAL_DESC');
        }
        const details: string[] = [];
        segments.forEach((segment, segmentIndex) => {
            const flightDetails = cache.get(segment.flightTripId);
            if (!flightDetails)
                return;
            let segmentLabel = '';
            if (segmentIndex === 0) {
                segmentLabel = this.translate.instant('FLIGHT_BOOKING.DEPARTURE');
            }
            else if (segmentIndex === 1 && this.flightType() === 'Round Trip') {
                segmentLabel = this.translate.instant('FLIGHT_BOOKING.RETURN');
            }
            else {
                segmentLabel = `${this.translate.instant('FLIGHT_BOOKING.SEGMENT')} ${segmentIndex + 1}`;
            }
            const seatNumbers = new Set<string>();
            segment.travelers.forEach(traveler => {
                if (traveler.seatId && flightDetails.seat_map) {
                    const seat = flightDetails.seat_map.seats.find(s => s.id === traveler.seatId);
                    if (seat) {
                        seatNumbers.add(seat.seat_number);
                    }
                }
            });
            const mealNames = new Set<string>();
            segment.travelers.forEach(traveler => {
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
                const seatsLabel = this.translate.instant('FLIGHT_BOOKING.SEATS');
                segmentDetails.push(`${segmentLabel}: ${seatsLabel} ${seatsText}`);
            }
            if (mealNames.size > 0) {
                const mealsText = Array.from(mealNames).join(', ');
                const mealsLabel = this.translate.instant('FLIGHT_BOOKING.MEALS');
                segmentDetails.push(`${mealsLabel}: ${mealsText}`);
            }
            if (segmentDetails.length > 0) {
                details.push(segmentDetails.join(' | '));
            }
        });
        if (details.length === 0) {
            return this.translate.instant('FLIGHT_BOOKING.DEPARTURE_SEAT_MEAL_DESC');
        }
        return details.join(' • ');
    });
    ngOnInit() {
        this.bookingService.currentStep.set(3);
        this.bookingService.isApprovalRequired.set(true);
        this.flightsOptionsFacade.ensureTravelersLoaded();
    }
    backToHome(): void {
        this.routingUtil.navigate('flight');
    }
    navigateToFlightList(): void {
        this.routingUtil.navigate('flights/list').catch(() => { });
    }
    navigateToTravelerDetailsEdit(): void {
        void this.router.navigate(['../overview'], {
            relativeTo: this.route,
            queryParams: { section: 'traveler-details', edit: 'true' },
        });
    }
}
