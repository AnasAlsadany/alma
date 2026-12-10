/** View-model for the booking details panel (left sidebar). */
export interface CabDetailsBookingDetail {
  readonly key: string;
  readonly value: string;
}

/** View-model for fare summary line items. */
export interface CabFareLine {
  readonly label: string;
  readonly amount: number;
}

/** Aggregated view state for the cab details-booking page. */
export interface CabDetailsBookingViewState {
  readonly loading: boolean;
  readonly vehicleId: number | null;
  readonly vehicleName: string;
  readonly vehicleType: string;
  readonly vehicleImage: string;
  readonly showDriverDetails: boolean;
}

export const INITIAL_CAB_DETAILS_VIEW_STATE: CabDetailsBookingViewState = {
  loading: false,
  vehicleId: null,
  vehicleName: '',
  vehicleType: '',
  vehicleImage: '',
  showDriverDetails: false,
} as const;
