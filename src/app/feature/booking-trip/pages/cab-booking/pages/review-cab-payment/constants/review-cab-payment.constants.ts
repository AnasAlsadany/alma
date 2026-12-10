import type { BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import type { BaseFare, Discount, OtherService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import type { CabCompleteCardData } from '../../complete-cab-booking/constants/complete-cab-booking.constants';

export interface ReviewCabBookingData {
  otherServices: unknown[];
  return_trip: boolean;
  details: Record<string, unknown>;
  itineraries: unknown[];
}

export const REVIEW_CAB_PAYMENT_DEFAULTS: Readonly<{
  bookingDetails: BookingDetail[];
  bookingData: ReviewCabBookingData;
  baseFare: BaseFare;
  otherServices: OtherService[];
  discounts: Discount;
  totalCost: number;
  cabData: CabCompleteCardData;
}> = {
  bookingDetails: [
    // { key: 'HOTEL_BOOKING.BOOKING_ON_BEHALF', value: 'Badael' },
    { key: 'HOTEL_BOOKING.TRIP_DATE', value: '31 Jul 2025' },
    { key: 'HOTEL_BOOKING.TRIP_ID', value: '#1120' },
    { key: 'HOTEL_BOOKING.TRIP_TYPE', value: 'Business' },
  ],
  bookingData: {
    otherServices: [],
    return_trip: false,
    details: {},
    itineraries: [],
  },
  baseFare: { 'CAB_BOOKING.ONE_DAY_RENTAL': 100 },
  otherServices: [
    { name: 'CAB_BOOKING.INSURANCE', amount: 20 },
    { name: 'CAB_BOOKING.TAXES_FEES', amount: 20 },
  ],
  discounts: { percentage: 4.11, amount: 30 },
  totalCost: 115,
  cabData: {
    type: 'Premium',
    model: 'Toyota Innova',
    location: 'King Khalid Intl Airport (RUH)',
    dropOffLocation: 'Wadi Laban, Riyadh',
    pickUpDate: 'Sun, 22 Jun 2025',
    pickUpTime: '11:40',
    refundable: false,
    image: 'assets/FakeImage/Cab model.svg',
  },
} as const;
