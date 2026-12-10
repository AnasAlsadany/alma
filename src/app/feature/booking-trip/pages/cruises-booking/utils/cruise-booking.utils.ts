import { HotelBookingUtils } from '../../hotel-booking/utils/hotel-booking.utils';

export class CruiseBookingUtils {
  static ensureDatesForApi(
    departure: string,
    returnDate: string,
  ): { departureForApi: string; returnForApi: string } {
    const { checkInForApi, checkOutForApi } = HotelBookingUtils.ensureDatesForApi(
      departure,
      returnDate,
    );
    return {
      departureForApi: checkInForApi,
      returnForApi: checkOutForApi,
    };
  }

  static formatDisplayDate = HotelBookingUtils.formatDisplayDate;
  static parseExpiry = HotelBookingUtils.parseExpiry;
  static formatGuestsDisplay = HotelBookingUtils.formatGuestsDisplay;
}
