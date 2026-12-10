import { HolidayBookingFor } from './holiday-search.models';

export interface HolidayBookingTraveler {
  readonly traveler_type: 'user' | 'family_member';
  readonly traveler_id: number;
}

export interface HolidayBookingBillingEntity {
  readonly reason_for_travel?: string;
  readonly travel_remarks?: string;
  readonly bill_to_client?: boolean;
}

export interface HolidayBookingRequest {
  readonly booking_for: HolidayBookingFor;
  readonly holiday_package_id: number;
  readonly traveler_id?: number;
  readonly departure_date: string;
  readonly adults: number;
  readonly children: number;
  readonly travelers: HolidayBookingTraveler[];
  readonly has_insurance: true;
  readonly insurance_plan_id: number;
  readonly billing_entity?: HolidayBookingBillingEntity;
  readonly payment_method?: 'wallet' | 'amazon';
  readonly booking_status?: 'hold' | 'confirmed';
}

export interface HolidayBookingResponse {
  readonly success?: boolean;
  readonly message?: string;
  readonly data?: {
    readonly booking_reference?: string;
    readonly status?: string;
    readonly amazon_pay?: {
      readonly redirect_url?: string;
    };
  };
}
