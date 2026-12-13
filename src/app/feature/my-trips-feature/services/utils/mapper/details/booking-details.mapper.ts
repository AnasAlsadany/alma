import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { normalizeServiceType } from '../../shared/mytrips-format.util';
import { mapCabBookingDetails } from './cab-mytrips-details.mapper';
import { mapCruiseBookingDetails } from './cruise-mytrips-details.mapper';
import { mapFlightBookingDetails } from './flight-mytrips-details.mapper';
import { mapHolidayPackageBookingDetails } from './holiday-mytrips-details.mapper';
import { mapHotelBookingDetails } from './hotel-mytrips-details.mapper';
import { mapInsuranceBookingDetails } from './insurance-mytrips-details.mapper';
import { mapEsimBookingDetails } from './esim-mytrips-details.mapper';
import { mapExcursionBookingDetails } from './excursion-mytrips-details.mapper';
import { mapTrainBookingDetails } from './train-mytrips-details.mapper';
import { mapVisaBookingDetails } from './visa-mytrips-details.mapper';

export { mapFlightBookingDetails } from './flight-mytrips-details.mapper';
export { mapHotelBookingDetails } from './hotel-mytrips-details.mapper';
export { mapCabBookingDetails } from './cab-mytrips-details.mapper';
export { mapTrainBookingDetails } from './train-mytrips-details.mapper';
export { mapCruiseBookingDetails } from './cruise-mytrips-details.mapper';
export { mapHolidayPackageBookingDetails } from './holiday-mytrips-details.mapper';
export { mapVisaBookingDetails } from './visa-mytrips-details.mapper';
export { mapInsuranceBookingDetails } from './insurance-mytrips-details.mapper';
export { mapEsimBookingDetails } from './esim-mytrips-details.mapper';
export { mapExcursionBookingDetails } from './excursion-mytrips-details.mapper';

const DOMAIN_MAPPERS: Record<
  ReturnType<typeof normalizeServiceType>,
  (dto: BookingDetailsApiResponse) => MyTripDetailsViewModel
> = {
  flight: mapFlightBookingDetails,
  hotels: mapHotelBookingDetails,
  cabs: mapCabBookingDetails,
  train: mapTrainBookingDetails,
  cruise: mapCruiseBookingDetails,
  holiday_packages: mapHolidayPackageBookingDetails,
  visa: mapVisaBookingDetails,
  insurance: mapInsuranceBookingDetails,
  esim: mapEsimBookingDetails,
  excursion: mapExcursionBookingDetails,
};

export function mapBookingDetails(dto: BookingDetailsApiResponse): MyTripDetailsViewModel {
  const serviceType = normalizeServiceType(dto.service_type);
  const mapper = DOMAIN_MAPPERS[serviceType] ?? mapFlightBookingDetails;
  return mapper(dto);
}
