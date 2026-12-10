import { Injectable, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TravelersValue } from '../../../../shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';
import { FlightsOptionsFacade } from '../../../../pages/flight-bookings/services/state/flights-options.facade';
import { FlightsSearchFacade } from '../../../../pages/flight-bookings/services/state/flights-search.facade';
import { BookingService } from '../../../../pages/flight-bookings/services/booking.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import { toTravelerIdNumbers } from '../../../../pages/trains-booking/utils/helpers/train-format.util';
import { buildSearchTravelers } from '../../../../utils/helpers/search-travelers.util';
import {
  FlightSearchFormValue,
  FlightSearchNavigationQueryParams,
  FlightSearchSubmitResult,
} from './models/flight-search-tab.models';

@Injectable({ providedIn: 'root' })
export class FlightSearchTabSubmitFacade {
  private readonly bookingService = inject(BookingService);
  private readonly searchFacade = inject(FlightsSearchFacade);
  private readonly optionsFacade = inject(FlightsOptionsFacade);
  private readonly routingUtil = inject(RoutingUtil);

  submit(form: FormGroup): FlightSearchSubmitResult {
    if (form.invalid) {
      return { success: false, validationErrors: [] };
    }

    this.bookingService.clearBookingSession();

    const formValue = form.getRawValue() as FlightSearchFormValue;
    this.searchFacade.submitSearch(formValue);

    const travelerIds = toTravelerIdNumbers(formValue.booking_for);
    const searchTravelers = buildSearchTravelers(
      travelerIds,
      'flight',
      this.optionsFacade.travelersDataList(),
    );

    const travelersValue = formValue.travelers as TravelersValue | null;
    const queryParams = this.buildQueryParams(formValue, searchTravelers, travelersValue);

    void this.routingUtil.navigate('flights/list', { queryParams }).catch(() => {
      // Navigation failed silently (same as before)
    });

    return { success: true, validationErrors: [] };
  }

  buildQueryParams(
    formValue: FlightSearchFormValue,
    searchTravelers: ReturnType<typeof buildSearchTravelers>,
    travelersValue: TravelersValue | null,
  ): FlightSearchNavigationQueryParams {
    const queryParams: FlightSearchNavigationQueryParams = {
      search_type: formValue.search_type,
      from_city_id: formValue.from_city_id,
      to_city_id: formValue.to_city_id,
      departure_date: formValue.departure_date,
      class: formValue.class || travelersValue?.travelClass || 'economy',
    };

    if (formValue.return_date) {
      queryParams.return_date = formValue.return_date;
    }

    if (searchTravelers.length > 0) {
      queryParams.booking_for = searchTravelers[0].traveler_id;
      queryParams.travelers = JSON.stringify(searchTravelers);
    }

    if (formValue.search_type === 'multi_city') {
      const segments = formValue.segments;
      if (segments && Array.isArray(segments) && segments.length > 0) {
        queryParams.segments = JSON.stringify(segments);
      }
    }

    return queryParams;
  }
}
