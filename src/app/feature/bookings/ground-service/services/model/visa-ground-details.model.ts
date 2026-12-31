import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface VisaGroundSummary {
  destination: string;
  visaType: string;
  planName: string;
  entryType: string;
  departure: string;
  return: string;
  applicants: string;
  refundPolicy: string;
  policyStatus: string;
}

export interface VisaGroundDetails extends GroundServiceDetailsShared {
  visaSummary: VisaGroundSummary;
}
