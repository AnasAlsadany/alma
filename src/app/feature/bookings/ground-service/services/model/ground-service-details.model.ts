import type { GroundServiceInvoice } from './ground-service-invoice.model';

export interface GroundServiceDetailsResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface GroundServiceActions {
  canDownloadInvoice: boolean;
  canCancelRequest: boolean;
  canModifyRequest: boolean;
  canSetCancellationFees: boolean;
  readOnly: boolean;
}

export interface GroundServiceTraveller {
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface GroundServiceTripDetails {
  bookingOnBehalf: string;
  tripDate: string;
  tripId: string;
  tripType: string;
  tripName: string;
}

export interface GroundServiceBookingDetailsBlock {
  bookedBy: string;
  bookedOn: string;
  approvalFrom: string;
  confirmationNumber: string;
  referenceNumber: string;
  numberOfRoom?: number | string;
  numberOfVehicle?: number | string;
  paymentMethod: string;
}

export interface GroundServiceBillingDetails {
  billingEntity: string;
  costCenter: string;
  reasonForTravel: string;
  billToClient: string;
  travelRemark: string;
}

export interface GroundServiceRemarks {
  name: string;
  remark: string;
  date: string;
}

export interface GroundServiceFareSummary {
  baseFare: { description: string; amount: number };
  otherService: { description: string; amount: number };
  taxesAndFees: number;
  platformFees: number;
  discount: { percentage: number; amount: number };
  totalFare: number;
  currency: string;
}

export interface GroundServiceDetailsShared {
  trip_id: string;
  status: string;
  booking_type: string;
  tripDetails: GroundServiceTripDetails;
  travellerDetails: GroundServiceTraveller[];
  bookingDetails: GroundServiceBookingDetailsBlock;
  companyBillingDetails: GroundServiceBillingDetails;
  remarks: GroundServiceRemarks;
  additionalInformation: { additionalTrNumber: string };
  fareSummary: GroundServiceFareSummary;
  actions: GroundServiceActions;
  invoice: GroundServiceInvoice | null;
  refundSectors?: { id: string; label: string }[];
  cancellationChargesAmount?: string;
  cancellationRequest?: unknown;
  cancellationSchedule?: { date: string; charge: string }[];
}
