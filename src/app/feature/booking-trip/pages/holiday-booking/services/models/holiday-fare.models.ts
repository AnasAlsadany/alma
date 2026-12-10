import { HolidayBookingFor } from './holiday-search.models';
import { HolidayPackagePolicy } from './holiday-package.models';

export interface HolidayFarePreviewRequest {
  readonly holiday_package_id: number;
  readonly booking_for: HolidayBookingFor;
  readonly traveler_id?: number[];
  readonly adults: number;
  readonly children: number;
  readonly rooms: number;
  readonly has_insurance: true;
  readonly insurance_plan_id: number;
}

export interface HolidayFarePreview {
  readonly adults: number;
  readonly children: number;
  readonly infants: number;
  readonly unit_price: number;
  readonly base_fare: number;
  readonly other_services: number;
  readonly taxes_fees: number;
  readonly platform_fee: number;
  readonly insurance_amount: number;
  readonly insurance_plan_id: number;
  readonly gift_voucher_discount: number;
  readonly discount_amount: number;
  readonly discount_percentage: number;
  readonly total_amount: number;
  readonly currency: string;
  readonly is_in_policy: boolean;
  readonly policy?: HolidayPackagePolicy;
}
