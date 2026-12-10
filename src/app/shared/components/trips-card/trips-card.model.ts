export interface TripField {
  label: string;
  value: string;
  valueColor?: string;
}

/** Refund row for cancelled trips (list cards; aligns with detail `cancelledRefund`). */
export interface TripCardCancelledRefund {
  cancelledOn: string;
  refundAmount: string;
}

export interface TripCardActions {
  cancel?: boolean;
  change?: boolean;
  download?: boolean;
}

export interface TripCardModel {
  id: string;
  trackId: string;
  tripId?: string;
  serviceType: string;
  serviceSubtype?: string | null;
  tripType: string;
  title: string;
  subtitle?: string;
  image?: string;
  /** Card status: 'Upcoming' | 'Pending' | 'Completed' | 'Cancelled' */
  status?: string;
  fields: TripField[];
  /** Present on cancelled cards: cancellation date + refundable amount. */
  cancelledRefund?: TripCardCancelledRefund;
  price?: string;
  /** Notice text shown below the fields row (e.g. "In Policy: ...") */
  notice?: string;
  traveler?: string;
  /** Display name from API `booked_by.name`. */
  bookedBy?: string;
  rating?: number;
  from?: string;
  to?: string;
}
