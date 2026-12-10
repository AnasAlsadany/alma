import type {
  BaseFare,
  BookingItem,
  Discount,
  OtherService,
} from 'shared/components/cards/fars-card-details/fars-card-details.component';

export interface BookingDetailsFareSummaryView {
  readonly baseFare?: BaseFare | number;
  readonly otherServices?: OtherService[];
  readonly taxesAndFees?: number;
  readonly platformFees?: number;
  readonly discounts?: Discount;
  readonly total?: number;
  readonly currency?: string;
}

/** Typed view of mapper output consumed by BookingDetailsComponent. */
export interface BookingDetailsViewModel {
  readonly trip_id?: string | number;
  readonly service?: string;
  readonly service_type?: string;
  readonly trip_name?: string;
  readonly trip_type?: string;
  readonly trip_date?: string;
  readonly status?: string;
  readonly raw_status?: string;
  readonly is_upcoming?: boolean;
  readonly requestedBy?: string;
  readonly requestedOn?: string;
  readonly approvalBy?: string;
  readonly approvedOn?: string;
  readonly paymentMethod?: string;
  readonly traveler_name?: string;
  readonly role?: string;
  readonly refundAmount?: string | number;
  readonly cancelledOn?: string;
  readonly corporate_name?: string;
  readonly cost_center?: string;
  readonly reason_for_travel?: string;
  readonly bill_to_client?: string | boolean;
  readonly travel_remark?: string;
  readonly additional_tr_number?: string;
  readonly approved?: boolean;
  readonly bookings?: BookingItem[];
  readonly _cabType?: string;
  readonly _seatsAndMealLine?: string;
  readonly _additionalTravellers?: string[];
  readonly _travellers?: readonly BookingDetailsGroundTravellerView[];
  readonly _primaryTraveller?: BookingDetailsPrimaryTravellerView;
  readonly fareSummary?: BookingDetailsFareSummaryView;
}

export interface BookingDetailsGroundTravellerView {
  readonly id: number;
  readonly displayName: string;
  readonly role: string;
  readonly email: string;
  readonly nationality: string;
  readonly documentType: string;
  readonly documentNumber: string;
}

export interface BookingDetailsPrimaryTravellerView {
  readonly name: string;
  readonly role: string;
}

export interface BookingDetailsCancelledRefundView {
  readonly refundAmount: string;
  readonly cancelledOn: string;
}

export interface BookingDetailsFareCardViewModel {
  readonly titleKey: string;
  readonly groundService: boolean;
  readonly bookings: BookingItem[];
  readonly baseFare: BaseFare;
  readonly otherServices: OtherService[];
  readonly totalTaxes: number;
  readonly platformFees: number;
  readonly discounts?: Discount;
  readonly totalCost: number;
  readonly currency: string;
}

export interface BookingDetailsUserRoleState {
  readonly isAdmin: boolean;
  readonly isCorporate: boolean;
}
