import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';
import {
  createEsimBookingDetails,
  formatEsimBookingForLabel,
  formatEsimTripDate,
  mapEsimBookingFor,
} from './esim-booking.util';

describe('mapEsimBookingFor', () => {
  it('maps Guest/Direct/Personal to personal and keeps business/lta', () => {
    expect(mapEsimBookingFor(TripBookingType.Guest)).toBe('personal');
    expect(mapEsimBookingFor(TripBookingType.Direct)).toBe('personal');
    expect(mapEsimBookingFor(TripBookingType.Personal)).toBe('personal');
    expect(mapEsimBookingFor(TripBookingType.Business)).toBe('business');
    expect(mapEsimBookingFor(TripBookingType.Lta)).toBe('lta');
  });
});

describe('createEsimBookingDetails (EB-001)', () => {
  it('omits empty Trip ID/Date rows and does not invent trip date', () => {
    const rows = createEsimBookingDetails({});
    expect(rows).toEqual([]);
    expect(rows.some((row) => row.key === 'ESIM_BOOKING.TRIP_DATE')).toBe(false);
    expect(rows.some((row) => row.key === 'ESIM_BOOKING.TRIP_ID')).toBe(false);
  });

  it('maps Plan ID as Trip ID and real search/API context when provided', () => {
    const rows = createEsimBookingDetails({
      tripDate: '2025-07-31',
      tripType: 'personal',
      tripName: 'Saudi Arabia Trip',
      tripId: 42,
    });

    expect(rows.find((row) => row.key === 'ESIM_BOOKING.TRIP_DATE')?.value).toBe(
      formatEsimTripDate('2025-07-31'),
    );
    expect(rows.find((row) => row.key === 'ESIM_BOOKING.TRIP_TYPE')?.value).toBe(
      'ESIM_BOOKING.TRIP_TYPE_PERSONAL',
    );
    expect(rows.find((row) => row.key === 'ESIM_BOOKING.TRIP_NAME')?.value).toBe(
      'Saudi Arabia Trip',
    );
    expect(rows.find((row) => row.key === 'ESIM_BOOKING.TRIP_ID')?.value).toBe(
      '#42',
    );
  });

  it('shows Trip ID alone when trip date is unavailable', () => {
    const rows = createEsimBookingDetails({ tripId: 99 });
    expect(rows).toEqual([{ key: 'ESIM_BOOKING.TRIP_ID', value: '#99' }]);
  });

  it('formats booking_for labels without defaulting to Business', () => {
    expect(formatEsimBookingForLabel('business')).toBe(
      'ESIM_BOOKING.TRIP_TYPE_BUSINESS',
    );
    expect(formatEsimBookingForLabel('lta')).toBe('ESIM_BOOKING.TRIP_TYPE_LTA');
    expect(formatEsimBookingForLabel(null)).toBe('');
    expect(formatEsimBookingForLabel(undefined)).toBe('');
  });
});
