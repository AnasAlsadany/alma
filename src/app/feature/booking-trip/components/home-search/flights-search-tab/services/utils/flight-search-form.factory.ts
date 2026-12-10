import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TravelersValue } from '../../../../../shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';
import { bookingForTravelersRequired } from '../validators/flight-search-tab.validators';
export function createDefaultFlightTravelersValue(): TravelersValue {
  return {
    rooms: 1,
    adults: 1,
    children: 0,
    infants: 0,
    travelClass: 'economy',
  };
}

export function createFlightSearchSegment(
  fb: FormBuilder,
  from_city_id: number | null = null,
  to_city_id: number | null = null,
  departure_date: string = '',
): FormGroup {
  return fb.group({
    from_city_id: [from_city_id],
    to_city_id: [to_city_id],
    departure_date: [departure_date],
  });
}

export function createFlightSearchForm(fb: FormBuilder): FormGroup {
  return fb.group({
    search_type: ['one_way', Validators.required],
    from_city_id: [null, Validators.required],
    to_city_id: [null, Validators.required],
    departure_date: ['', Validators.required],
    return_date: [null],
    class: [null, Validators.required],
    travelers: [createDefaultFlightTravelersValue()],
    booking_for: [[] as (string | number)[], bookingForTravelersRequired()],
    add_hotel: [false],
    add_car: [false],
    segments: fb.array([]),
  });
}
