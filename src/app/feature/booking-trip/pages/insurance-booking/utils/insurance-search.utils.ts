import { TripBookingType, type TripBookingForType } from '../../../shared/models/trip-booking-type.model';
import type { OtherService } from '../../../shared/business/fare-summary/models/fare-summary-input.model';
import type { BookingCardData } from '../../../shared/business/booking-summary-card/booking-summary-card.component';
import type { InsuranceBookingFor, InsurancePlanBenefit, InsurancePlanCard, InsuranceTravelerRef } from '../services/models/insurance-search.models';
import type { InsuranceFarePreview } from '../services/models/insurance-fare.models';
import type { InsurancePlanDetails, InsurancePlanListItem } from '../services/models/insurance-plan.models';
import type { Traveler } from '../../hotel-booking/services/models/hotel-search.models';

const DAY_NAMES_FULL = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
] as const;

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export function toISODateString(value: Date | string | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeTravelerIds(val: unknown): (string | number)[] {
  if (Array.isArray(val)) return val;
  if (val == null || val === '') return [];
  return [val as string | number];
}

export function getDayName(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  return DAY_NAMES_FULL[date.getDay()];
}

export function formatDateShort(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear().toString().slice(-2);
  return `${day} ${month}'${year}`;
}

export function formatDateForDisplay(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `${days[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function mapInsuranceBookingFor(
  bookingType: TripBookingForType | null | undefined,
): InsuranceBookingFor {
  if (bookingType === TripBookingType.Lta) return 'lta';
  if (bookingType === TripBookingType.Business) return 'business';
  if (bookingType === TripBookingType.Guest) return 'guest';
  // personal + direct (+ unknown) → personal — same hotel/cruise UX outcome
  return 'personal';
}

/** Display label for booking_for in booking page heads. */
export function formatInsuranceBookingForLabel(
  bookingFor: InsuranceBookingFor | string | null | undefined,
): string {
  switch (bookingFor) {
    case 'personal':
      return 'Personal';
    case 'guest':
      return 'Guest';
    case 'lta':
      return 'LTA';
    case 'business':
      return 'Business';
    default:
      return bookingFor ? String(bookingFor) : 'Business';
  }
}

export function mapTravelersToRefs(
  travelerIds: (string | number)[],
  travelers: Traveler[],
): InsuranceTravelerRef[] {
  return travelerIds
    .map((id) => Number(id))
    .filter((id) => !Number.isNaN(id))
    .map((id) => {
      const match = travelers.find((traveler) => Number(traveler.id) === id);
      const type = match?.type === 'family_member' ? 'family_member' : 'user';
      return { traveler_type: type as 'user' | 'family_member', traveler_id: id };
    });
}

function benefitCoverageAmount(benefit: InsurancePlanBenefit): number {
  return benefit.coverage_amount ?? benefit.amount ?? 0;
}

function benefitAmountByCodeOrKeywords(
  benefits: InsurancePlanBenefit[] | null | undefined,
  codes: readonly string[],
  keywords: readonly string[],
): number {
  if (!benefits?.length) return 0;

  const codeMatch = benefits.find((benefit) => {
    const code = (benefit.code ?? '').toLowerCase();
    return !!code && codes.includes(code);
  });
  if (codeMatch) return benefitCoverageAmount(codeMatch);

  const keywordMatch = benefits.find((benefit) => {
    const haystack = [
      benefit.code,
      benefit.title,
      benefit.name,
      benefit.label,
      benefit.coverage_label,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return keywords.some((keyword) => haystack.includes(keyword));
  });
  return keywordMatch ? benefitCoverageAmount(keywordMatch) : 0;
}

export function mapPlanCardToListItem(plan: InsurancePlanCard): InsurancePlanListItem {
  const benefits = plan.card_benefits ?? plan.benefits ?? [];
  return {
    id: plan.id,
    insurerName: plan.provider?.name ?? '',
    planName: plan.name,
    logo: plan.provider?.logo_url ?? null,
    medicalExpenses: benefitAmountByCodeOrKeywords(
      benefits,
      ['medical_expenses'],
      ['medical'],
    ),
    lossOfPassport: benefitAmountByCodeOrKeywords(
      benefits,
      ['loss_of_passport', 'trip_cancellation'],
      ['passport', 'cancellation'],
    ),
    baggageLoss: benefitAmountByCodeOrKeywords(
      benefits,
      ['baggage_loss'],
      ['baggage', 'luggage'],
    ),
    price: plan.total_amount,
    currency: plan.currency || 'SAR',
    planType: plan.plan_type,
    isInPolicy: plan.is_in_policy ?? plan.policy?.is_in_policy ?? plan.policy?.in_policy,
    requiresApproval: plan.requires_approval ?? plan.policy?.requires_approval,
    isRefundable: plan.is_refundable,
    refundableLabel: plan.refundable_label,
    benefits,
    raw: plan,
  };
}

export function mapFarePreviewToSummary(
  fare: InsuranceFarePreview | null,
  adultsCount?: number,
): {
  baseFare: Record<string, number>;
  baseFareTranslateParams: Record<string, unknown>;
  otherServices: OtherService[];
  discounts: { percentage: number; amount: number };
  totalCost: number;
  currency: string;
} {
  if (!fare) {
    return {
      baseFare: {},
      baseFareTranslateParams: {},
      otherServices: [],
      discounts: { percentage: 0, amount: 0 },
      totalCost: 0,
      currency: 'SAR',
    };
  }

  const otherServices: OtherService[] = [];
  if (fare.taxes_fees) {
    otherServices.push({ name: 'INSURANCE_DETAILS.TAXES_FEES', amount: fare.taxes_fees });
  }
  if (fare.platform_fee) {
    otherServices.push({ name: 'INSURANCE_DETAILS.PLATFORM_FEES', amount: fare.platform_fee });
  }

  return {
    baseFare: { 'INSURANCE_DETAILS.BASE_FARE_ADULT': fare.base_fare },
    baseFareTranslateParams: { count: adultsCount ?? fare.adults ?? 1 },
    otherServices,
    discounts: {
      percentage: fare.discount_percentage ?? 0,
      amount: fare.discount_amount ?? 0,
    },
    totalCost: fare.total_amount,
    currency: fare.currency || 'SAR',
  };
}

/** Build a fare-summary payload from plan-details `insurance` pricing. */
export function mapPlanInsuranceToFareSummary(
  details: InsurancePlanDetails | null,
  adultsCount?: number,
): ReturnType<typeof mapFarePreviewToSummary> {
  const insurance = details?.insurance;
  if (!insurance) {
    return mapFarePreviewToSummary(null, adultsCount);
  }

  return mapFarePreviewToSummary(
    {
      base_fare: insurance.base_fare,
      taxes_fees: insurance.taxes_fees,
      platform_fee: insurance.platform_fee,
      total_amount: insurance.total_amount,
      currency: insurance.currency,
      adults: adultsCount ?? details?.summary.travelers_count ?? 1,
      is_in_policy: details?.policy?.is_in_policy ?? details?.policy?.in_policy,
      requires_approval: details?.policy?.requires_approval,
      policy: details?.policy,
    },
    adultsCount ?? details?.summary.travelers_count,
  );
}

export function mapPlanDetailsToCard(
  details: InsurancePlanDetails | null,
  startDate?: string | null,
  endDate?: string | null,
): BookingCardData {
  const insurance = details?.insurance;
  const provider = insurance?.provider;
  const summary = details?.summary;
  const isInPolicy = details?.policy?.is_in_policy ?? details?.policy?.in_policy;
  const logoUrl = provider?.logo_url?.trim() || '';

  return {
    name: provider?.name ?? insurance?.name ?? '',
    location: provider?.name ?? summary?.destination?.label ?? summary?.destination?.name ?? '',
    checkIn: formatDateForDisplay(startDate ?? summary?.start_date),
    checkOut: formatDateForDisplay(endDate ?? summary?.end_date),
    policy: insurance?.refundable_label ?? '',
    policyStatus: details?.policy?.policy_label
      ?? (isInPolicy ? 'In Policy' : 'Out of Policy'),
    isRefundable: insurance?.is_refundable,
    isInPolicy,
    image: logoUrl || 'assets/FakeImage/insturance.svg',
  };
}

export function resolvePlanBenefits(
  details: InsurancePlanDetails | null,
): Array<{
  title: string;
  amount?: number | null;
  coverageLabel?: string | null;
  isIncluded?: boolean;
  description?: string | null;
}> {
  const benefits = [...(details?.insurance?.benefits ?? [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );

  return benefits.map((benefit) => ({
    title: benefit.title,
    amount: benefit.coverage_amount,
    coverageLabel: benefit.coverage_label,
    isIncluded:
      benefit.coverage_amount == null ||
      benefit.coverage_label?.toLowerCase() === 'included',
    description: benefit.description,
  }));
}
