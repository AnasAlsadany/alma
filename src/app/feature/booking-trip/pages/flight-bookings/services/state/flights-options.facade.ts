import { Injectable, inject, computed } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, of, EMPTY } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { FlightsOptionsService } from '../api/flights-options.service';
import { FlightsOptionsState } from './flights-options.state';
import { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { Airport, City, Option, TravelersData } from '../models/flight-options.model';
import { TitleCasePipe } from '@angular/common';
import { FlightsSearchFacade } from './flights-search.facade';
import {
    resolveTravelerDetailsApiType,
    TravelerDetailsApiType,
} from '../../utils/helpers/flight-traveler-details-type.util';
import { BookingStateService } from './booking.state';
import { withPremiumEconomyClass } from '../../../../shared/utils/travel-class-options.util';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';
@Injectable({
    providedIn: 'root'
})
export class FlightsOptionsFacade {
    private readonly optionsService = inject(FlightsOptionsService);
    private readonly state = inject(FlightsOptionsState);
    private readonly searchFacade = inject(FlightsSearchFacade);
    private readonly bookingState = inject(BookingStateService);
    private readonly translate = inject(TranslateService);
    readonly isLoading = this.state.isLoading.asReadonly();
    readonly error = this.state.error.asReadonly();
    private readonly rawData = computed(() => this.state.rawData());
    readonly airports = computed<Airport[]>(() => {
        const data = this.rawData();
        return data?.search_options?.airports || [];
    });
    readonly cities = computed<City[]>(() => {
        const data = this.rawData();
        return data?.search_options?.cities || [];
    });
    readonly tripTypes = computed<Option[]>(() => {
        const data = this.rawData();
        return data?.search_options?.trip_types || [];
    });
    readonly classes = computed<Option[]>(() => {
        const data = this.rawData();
        return data?.search_options?.classes || [];
    });
    readonly filterOptions = computed(() => {
        const data = this.rawData();
        return data?.filter_options || null;
    });
    readonly bookingOptions = computed(() => {
        const data = this.rawData();
        return data?.booking_options || null;
    });
    readonly airportOptions = computed<SelectOption[]>(() => {
        const cities = this.cities();
        return cities.map(city => {
            const label = city.name;
            return {
                value: city.id.toString(),
                label
            };
        });
    });
    readonly tripTypeOptions = computed<SelectOption[]>(() => {
        const tripTypes = this.tripTypes();
        return tripTypes.map((type: Option) => ({
            value: type.value,
            label: type.label
        }));
    });
    readonly tripTypeFormOptions = computed<SelectOption[]>(() => {
        const tripTypes = this.tripTypes();
        return tripTypes.map((type: Option) => {
            return { value: type.value, label: new TitleCasePipe().transform(type.label) };
        });
    });
    readonly airportDetails = computed<Record<string, string>>(() => {
        const cities = this.cities();
        const details: Record<string, string> = {};
        cities.forEach(city => {
            if (city.airports && city.airports.length > 0) {
                const airport = city.airports[0];
                details[city.id.toString()] = `${airport.code}, ${airport.name}`;
            }
            else {
                details[city.id.toString()] = city.name;
            }
        });
        return details;
    });
    readonly cityNames = computed<Record<string, string>>(() => {
        const cities = this.cities();
        const names: Record<string, string> = {};
        cities.forEach(city => {
            names[city.id.toString()] = city.name;
        });
        return names;
    });
    getCityIdFromAirportOrCityId(airportOrCityId: string | number | null): number | null {
        if (!airportOrCityId)
            return null;
        const id = Number(airportOrCityId);
        const city = this.cities().find(c => c.id === id);
        if (city)
            return city.id;
        const airport = this.getAirportById(id);
        if (airport?.city?.id)
            return airport.city.id;
        const airportByCity = this.getAirportByCityId(id);
        if (airportByCity?.city?.id)
            return airportByCity.city.id;
        return null;
    }
    getAirportDetailById(id: string | number | null): string {
        if (!id)
            return '';
        const details = this.airportDetails();
        return details[id.toString()] || '';
    }
    getCityNameById(id: string | number | null): string {
        if (!id)
            return '';
        const names = this.cityNames();
        return names[id.toString()] || '';
    }
    readonly classOptions = computed<SelectOption[]>(() => {
        const classes = this.classes();
        const mapped = classes.map((cls: Option) => ({
            value: cls.value,
            label: cls.label
        }));
        return withPremiumEconomyClass(mapped, this.translate.instant('PREMIUM_ECONOMY'));
    });
    readonly bookingTypeOptions = computed<SelectOption[]>(() => {
        const bookingOptions = this.bookingOptions();
        if (!bookingOptions?.booking_types)
            return [];
        return bookingOptions.booking_types.map((type: Option) => ({
            value: type.value,
            label: type.label
        }));
    });
    /** Raw traveler rows for trip-details / travelar-details (empty until `loadTravelers()` completes). */
    readonly travelersDataList = computed<TravelersData[]>(() => {
        const travelers = this.state.travelers();
        return Array.isArray(travelers) ? travelers : [];
    });
    loadOptions(): void {
        if (this.state.isLoading() || this.rawData() !== null) {
            return;
        }
        this.state.setLoading(true);
        this.optionsService.getFlightOptions()
            .pipe(catchError(error => {
            this.state.setError(error?.message || 'Failed to load flight options');
            return of(null);
        }))
            .subscribe(response => {
            if (response?.data) {
                this.state.setData(response.data);
            }
            this.state.setLoading(false);
        });
    }
    getCityById(id: number): City | undefined {
        return this.cities().find(city => city.id === id);
    }
    getAirportById(id: number): Airport | undefined {
        return this.airports().find(airport => airport.id === id);
    }
    getCityIdByCode(code: string): number | null {
        if (!code)
            return null;
        const airport = this.airports().find(a => a.code.toLowerCase() === code.toLowerCase());
        return airport?.city?.id || null;
    }
    getAirportByCityId(cityId: number): Airport | undefined {
        const city = this.cities().find(c => c.id === cityId);
        if (!city?.airports?.length)
            return undefined;
        const airportId = city.airports[0].id;
        return this.getAirportById(airportId);
    }
    /** Fetches travelers from API (call when opening flight search; not cached). */
    loadTravelers(): void {
        this.optionsService.getTravelers(
            this.bookingState.corporateId(),
            mapTripBookingTypeToServiceBookingFor(
              this.bookingState.bookingType() || TripBookingType.Business,
            ),
        )
            .pipe(catchError(error => {
            this.state.setError(error?.message || 'Failed to load travelers');
            return of(null);
        }))
            .subscribe(response => {
            if (response?.data) {
                this.state.travelers.set(response.data as TravelersData[]);
            }
        });
    }
    /** Loads travelers only if not already in state (booking steps after search). */
    ensureTravelersLoaded(): void {
        if (this.state.travelers() !== null) {
            return;
        }
        this.loadTravelers();
    }
    readonly travelersOptions = computed<SelectOption[]>(() => {
        const travelers = this.state.travelers();
        if (!Array.isArray(travelers))
            return [];
        return travelers.map((traveler: TravelersData) => ({
            value: traveler.id.toString(),
            label: `${traveler.name}`
        }));
    });
    getBookingForSecondaryDetail(travelerId: string | number | (string | number)[] | null | undefined): string {
        if (travelerId == null || travelerId === '')
            return '';
        const travelers = this.state.travelers();
        if (!Array.isArray(travelers))
            return '';
        const ids = Array.isArray(travelerId)
            ? travelerId.map(v => Number(v)).filter(n => Number.isFinite(n) && n > 0)
            : [Number(travelerId)].filter(n => Number.isFinite(n) && n > 0);
        if (ids.length === 0)
            return '';
        const parts = ids.map(id => {
            const traveler = travelers.find(t => t.id === id);
            return traveler?.email?.trim() || traveler?.name?.trim() || '';
        }).filter(Boolean);
        return parts.join(', ');
    }
    getTravelerById(travelerId: string | number | null): TravelersData | null {
        if (!travelerId)
            return null;
        const travelers = this.state.travelers();
        if (!Array.isArray(travelers))
            return null;
        const id = Number(travelerId);
        if (isNaN(id))
            return null;
        return travelers.find(t => t.id === id) || null;
    }

    resolveTravelerDetailsType(travelerId: number): TravelerDetailsApiType {
        return resolveTravelerDetailsApiType(travelerId, {
            criteriaTravelers: this.searchFacade.criteria()?.travelers,
            apiTraveler: this.getTravelerById(travelerId),
        });
    }
}
