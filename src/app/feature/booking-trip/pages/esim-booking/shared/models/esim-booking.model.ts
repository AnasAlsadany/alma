import { EsimPlan, TravelerDetails } from './esim-plan.model';

export interface CreateEsimBookingRequest {
  planId: string;
  travelerDetails: TravelerDetails;
  bookingFor?: string;
  specialRequests?: string;
  paymentMethod?: 'corporate_account' | 'credit_card' | 'wallet';
}

export interface EsimBookingResponse {
  id: string;
  bookingNumber: string;
  plan: EsimPlan;
  travelerDetails: TravelerDetails;
  status: 'pending' | 'confirmed' | 'active' | 'expired' | 'cancelled';
  qrCode?: string;
  activationCode?: string;
  totalAmount: number;
  currency: string;
  createdAt: string;
  activatedAt?: string;
  expiresAt: string;
}

export interface EsimBookingState {
  selectedPlan: EsimPlan | null;
  travelerDetails: TravelerDetails | null;
  currentStep: number;
  isLoading: boolean;
  error: string | null;
}

export interface EsimBookingSummary {
  plan: EsimPlan;
  travelerName: string;
  travelerEmail: string;
  totalAmount: number;
  currency: string;
}
