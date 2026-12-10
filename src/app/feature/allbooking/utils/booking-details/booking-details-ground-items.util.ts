import type { GroundDetailItem } from '../allbooking-shared/allbooking-ground-items.util';
import {
  buildAdditionalInfoItems,
  buildBookingDetailItems,
  buildCompanyBillingItems,
} from '../allbooking-shared/allbooking-ground-items.util';
import {
  buildHotelAdditionalInfoItems,
  buildHotelBookingDetailItems,
  buildHotelCompanyBillingItems,
} from './booking-details-hotel-ground-items.util';
import { buildGroundTravellerDetailItems } from './booking-details-travellers.util';
import type { BookingDetailsViewModel } from '../../models/booking-details.view-model';

function asGroundBookingRecord(
  booking: BookingDetailsViewModel,
): Record<string, unknown> {
  return booking as Record<string, unknown>;
}

export function buildBookingDetailItemsForService(
  isGroundService: boolean,
  booking: BookingDetailsViewModel,
): GroundDetailItem[] {
  const record = asGroundBookingRecord(booking);
  return isGroundService
    ? buildHotelBookingDetailItems(record)
    : buildBookingDetailItems(record);
}

export function buildCompanyBillingItemsForService(
  isGroundService: boolean,
  booking: BookingDetailsViewModel,
): GroundDetailItem[] {
  const record = asGroundBookingRecord(booking);
  return isGroundService
    ? buildHotelCompanyBillingItems(record)
    : buildCompanyBillingItems(record);
}

export function buildAdditionalInfoItemsForService(
  isGroundService: boolean,
  booking: BookingDetailsViewModel,
): GroundDetailItem[] {
  const record = asGroundBookingRecord(booking);
  return isGroundService
    ? buildHotelAdditionalInfoItems(record)
    : buildAdditionalInfoItems(record);
}

export function buildAdditionalTravellerItemsForService(
  _isGroundService: boolean,
  booking: BookingDetailsViewModel,
): GroundDetailItem[] {
  return buildGroundTravellerDetailItems(asGroundBookingRecord(booking));
}
