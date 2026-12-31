import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface EsimGroundSummary {
  planName: string;
  provider: string;
  location: string;
  coverageType: string;
  planType: string;
  dataAllowance: string;
  validity: string;
  tripDate: string;
  refundPolicy: string;
  policyStatus: string;
}

export interface EsimGroundDetails extends GroundServiceDetailsShared {
  esimSummary: EsimGroundSummary;
}
