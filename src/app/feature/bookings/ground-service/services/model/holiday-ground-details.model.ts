import type { GroundServiceDetailsShared } from './ground-service-details.model';

export interface HolidayGroundSummary {
  title: string;
  location: string;
  packageType: string;
  duration: string;
  departure: string;
  return: string;
  guests: string;
  refundPolicy: string;
  policyStatus: string;
}

export interface HolidayGroundDetails extends GroundServiceDetailsShared {
  holidayPackageSummary: HolidayGroundSummary;
}
