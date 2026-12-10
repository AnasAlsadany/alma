export const HOTEL_BOOKING_STATE_KEY = 'hotelBooking' as const;

export interface HotelBookingState {
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  rooms: number;
  roomId?: number;
  roomName?: string;
}

export function isHotelBookingState(
  value: unknown
): value is HotelBookingState {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s['checkInDate'] === 'string' &&
    typeof s['checkOutDate'] === 'string' &&
    typeof s['adults'] === 'number' &&
    typeof s['children'] === 'number' &&
    typeof s['rooms'] === 'number'
  );
}

export function createDefaultHotelBookingState(): HotelBookingState {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const toYmd = (d: Date) => d.toISOString().slice(0, 10);
  return {
    checkInDate: toYmd(today),
    checkOutDate: toYmd(tomorrow),
    adults: 1,
    children: 0,
    rooms: 1,
  };
}
