import { TripBookingType, type TripBookingForType } from '../../../shared/models/trip-booking-type.model';
import type { OtherService } from '../../../shared/business/fare-summary/models/fare-summary-input.model';
import type { VisaBookingFor, VisaPlanSummary } from '../services/models/visa-search.models';
import type { VisaFarePreview } from '../services/models/visa-fare.models';
import type { TravelerFormItem } from '../../hotel-booking/services/models/hotel-travelers-details.model';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function toISODateString(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeTravelerIds(
  value: unknown,
): (string | number)[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string' || typeof item === 'number') return item;
        if (item && typeof item === 'object' && 'value' in item) {
          return (item as { value: string | number }).value;
        }
        return null;
      })
      .filter((item): item is string | number => item != null && item !== '');
  }
  if (typeof value === 'string' || typeof value === 'number') {
    return value === '' ? [] : [value];
  }
  return [];
}

export function getDayName(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return days[date.getDay()];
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

export function formatDateForSearchBar(
  dateValue: Date | string | null | undefined,
): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `${days[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function mapVisaBookingFor(
  bookingType: TripBookingForType | null | undefined,
): VisaBookingFor {
  if (bookingType === TripBookingType.Lta) return 'lta';
  if (bookingType === TripBookingType.Business) return 'business';
  if (bookingType === TripBookingType.Guest) return 'guest';
  return 'personal';
}

export function mapFarePreviewToSummary(
  fare: VisaFarePreview | null,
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
    otherServices.push({ name: 'VISAS_BOOKING.TAXES_FEES', amount: fare.taxes_fees });
  }
  if (fare.platform_fee) {
    otherServices.push({
      name: 'VISAS_BOOKING.PLATFORM_FEES',
      amount: fare.platform_fee,
    });
  }

  return {
    baseFare: { 'VISAS_BOOKING.ADULTS': fare.base_fare },
    baseFareTranslateParams: { count: adultsCount ?? fare.adults ?? 1 },
    otherServices,
    discounts: {
      percentage: fare.discount_percentage ?? 0,
      amount: fare.discount_amount ?? fare.gift_voucher_discount ?? 0,
    },
    totalCost: fare.total_amount,
    currency: fare.currency || 'SAR',
  };
}

export function getCheapestPlanPrice(plans: VisaPlanSummary[] | undefined): number | null {
  if (!plans?.length) return null;
  const prices = plans
    .map((plan) => plan.price ?? plan.amount ?? null)
    .filter((price): price is number => price != null && !Number.isNaN(price));
  if (!prices.length) return null;
  return Math.min(...prices);
}

export function travelerDisplayName(item: TravelerFormItem): string {
  return [item.first_name, item.last_name].filter(Boolean).join(' ').trim() || item.email;
}
