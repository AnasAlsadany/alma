import { HolidayBookingFor } from './holiday-search.models';
import { HolidayInsurancePlan } from './holiday-filters.models';

export interface HolidayDateRange {
  readonly from: string;
  readonly to: string;
  readonly from_label: string;
  readonly to_label: string;
  readonly label: string;
}

export interface HolidayPackageHeader {
  readonly id: number;
  readonly name: string;
  readonly slug: string;
  readonly duration_days: number;
  readonly duration_nights: number;
  readonly duration_badge: string;
  readonly location: string;
  readonly from_city: string;
  readonly to_city: string;
  readonly to_country: string;
  readonly date_range: HolidayDateRange;
  readonly is_refundable: boolean;
  readonly refund_label: string;
  readonly is_in_policy: boolean;
  readonly policy_label: string;
  readonly is_favorite: boolean;
  readonly requires_approval: boolean;
  readonly out_of_policy_reason: string | null;
  readonly package_category: string;
  readonly package_category_label: string;
  readonly hotel_category: string;
  readonly hotel_category_label: string;
}

export interface HolidayPolicyTraveler {
  readonly user_id: number;
  readonly user_name: string;
  readonly is_in_policy: boolean;
  readonly requires_approval: boolean;
  readonly approval_type: string;
  readonly out_of_policy_reasons: string[];
  readonly blocking_reasons: string[];
}

export interface HolidayPackagePolicy {
  readonly in_policy: boolean;
  readonly requires_approval: boolean;
  readonly travelers: HolidayPolicyTraveler[];
}

export interface HolidayGalleryImage {
  readonly id: number;
  readonly url: string;
  readonly caption: string;
  readonly is_primary: boolean;
}

export interface HolidayGallery {
  readonly primary: string;
  readonly images: HolidayGalleryImage[];
}

export interface HolidayPackageTabLink {
  readonly key: string;
  readonly label: string;
  readonly endpoint: string;
}

export interface HolidayCancellationPolicy {
  readonly id: number;
  readonly days_prior: number;
  readonly fee: number;
  readonly fee_type: string;
  readonly information: string;
}

export interface HolidayCostCenter {
  readonly id?: number;
  readonly code?: string;
  readonly name?: string;
  readonly budget?: string;
  readonly amount?: string;
}

export interface HolidayBillingEntity {
  readonly id?: number;
  readonly display_name?: string;
  readonly billing_entity_name?: string;
  readonly billing_entity_code?: string;
  readonly billing_address?: string;
  readonly currency?: string;
  readonly commercial_registry_number?: string;
  readonly vat_number?: string;
  readonly tax_description?: string;
  readonly address_summary?: string;
  readonly logo_url?: string;
  readonly contact_work_email?: string;
  /** Nested hotel-style shape (optional). */
  readonly cost_center?: HolidayCostCenter;
  readonly invoice_profile?: HolidayBillingEntity;
}

export interface HolidayPackageDetails {
  readonly header: HolidayPackageHeader;
  readonly policy: HolidayPackagePolicy;
  readonly cost_center: HolidayCostCenter | null;
  readonly billing_entity: HolidayBillingEntity | null;
  readonly gallery: HolidayGallery;
  readonly tabs: HolidayPackageTabLink[];
  readonly default_tab: string;
  readonly insurance_plans: HolidayInsurancePlan[];
  readonly cancellation_policies: HolidayCancellationPolicy[];
  readonly modification_policies: HolidayCancellationPolicy[];
}

export interface HolidayPackageDetailsQuery {
  readonly adults: number;
  readonly children: number;
  readonly departure_date: string;
  readonly booking_for: HolidayBookingFor;
  readonly traveler_id?: number[];
}
