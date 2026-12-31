import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface ExcursionGroundSummary {
  title: string;
  location: string;
  excursionType: string;
  duration: string;
  activityDate: string;
  startTime: string;
  guests: string;
  refundPolicy: string;
  policyStatus: string;
}

export interface ExcursionGroundDetails extends GroundServiceDetailsShared {
  excursionSummary: ExcursionGroundSummary;
}
