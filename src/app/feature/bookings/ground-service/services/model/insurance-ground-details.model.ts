import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface InsuranceGroundSummary {
  planName: string;
  provider: string;
  destination: string;
  familyType: string;
  coverageStart: string;
  coverageEnd: string;
  travellers: string;
  refundPolicy: string;
  policyStatus: string;
}

export interface InsuranceGroundDetails extends GroundServiceDetailsShared {
  plan_name?: string;
  insuranceSummary: InsuranceGroundSummary;
  company_billing_details: {
    billing_entity: string;
    cost_center: string;
    reason_for_travel: string;
    bill_to_client: string;
    travel_remark: string;
  };
}
