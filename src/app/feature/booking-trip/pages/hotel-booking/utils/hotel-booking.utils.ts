export class HotelBookingUtils {
  static ensureDatesForApi(
    checkIn: string,
    checkOut: string,
    roomsVal?: string | number
  ): { checkInForApi: string; checkOutForApi: string; rooms: number } {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let rooms = Number(roomsVal);
    if (isNaN(rooms) || rooms < 1) {
      rooms = 1;
    }

    if (checkIn && checkOut) {
      const ci = new Date(checkIn);
      const co = new Date(checkOut);
      if (!isNaN(ci.getTime()) && !isNaN(co.getTime()) && ci < co) {
        return { checkInForApi: checkIn, checkOutForApi: checkOut, rooms };
      }
    }

    return {
      checkInForApi: HotelBookingUtils.toIsoDate(today),
      checkOutForApi: HotelBookingUtils.toIsoDate(tomorrow),
      rooms,
    };
  }

  static toIsoDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  static formatDisplayDate(iso: string): string {
    try {
      const date = new Date(iso);
      if (isNaN(date.getTime())) return iso;
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  }

  static formatGuestsDisplay(adults: number, children: number): string {
    return children > 0 ? `${adults} + ${children}` : String(adults);
  }

  static parseExpiry(expiryValue?: string): { expiryMonth: string; expiryYear: string } {
    if (!expiryValue) {
      return { expiryMonth: '', expiryYear: '' };
    }

    const parts = expiryValue.split('/');
    return parts.length === 2
      ? { expiryMonth: parts[0], expiryYear: parts[1] }
      : { expiryMonth: '', expiryYear: '' };
  }
}
