import { TripBookingType, type TripBookingForType } from '../../../shared/models/trip-booking-type.model';
import type { HolidayBookingFor } from '../services/models/holiday-search.models';
import type {
  HolidayActivityItemData,
  HolidayCabItemData,
  HolidayFlightItemData,
  HolidayHotelItemData,
  HolidayItineraryDay,
  HolidayItineraryDayView,
  HolidayItineraryBlockView,
  HolidayMealItemData,
} from '../services/models/holiday-tabs.models';
import type { HolidayFarePreview } from '../services/models/holiday-fare.models';
import type { OtherService } from '../../../shared/business/fare-summary/models/fare-summary-input.model';
import type { HolidayTravelerPersonalData } from '../services/models/holiday-search.models';
import type {
  TravelerFormItem,
  TravelerPersonalData,
} from '../../hotel-booking/services/models/hotel-travelers-details.model';
import { mapApiTravelerToFormItem } from '../../../shared/utils/traveler-details.mapper.util';
import type { BookingCardData } from '../../../shared/business/booking-summary-card/booking-summary-card.component';
import type { HolidayPackageHeader, HolidayGallery } from '../services/models/holiday-package.models';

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

export function formatDateForSearchBar(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `${days[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function mapHolidayBookingFor(
  bookingType: TripBookingForType | null | undefined,
): HolidayBookingFor {
  if (bookingType === TripBookingType.Lta) return 'lta';
  if (bookingType === TripBookingType.Business) return 'business';
  if (bookingType === TripBookingType.Guest) return 'guest';
  return 'personal';
}

export function mapItineraryDaysToView(
  days: HolidayItineraryDay[] | null | undefined,
): HolidayItineraryDayView[] {
  if (!days?.length) return [];
  return days.map((day) => ({
    dayNumber: day.day_number,
    title: day.title,
    description: day.description,
    date: day.date,
    blocks: (day.items ?? [])
      .map((item) => mapItineraryItemToBlock(item))
      .filter((block): block is HolidayItineraryBlockView => block != null),
  }));
}

function mapItineraryItemToBlock(
  item: HolidayItineraryDay['items'][number],
): HolidayItineraryBlockView | null {
  switch (item.type) {
    case 'flight': {
      const data = item.data as HolidayFlightItemData;
      return {
        type: 'flight',
        data: {
          from: {
            city: data.from_location,
            airport: data.from_detail ?? '',
            code: '',
          },
          to: {
            city: data.to_location,
            airport: data.to_detail ?? '',
            code: '',
          },
          duration: data.duration,
        },
      };
    }
    case 'cab':
    case 'transfer': {
      const data = item.data as HolidayCabItemData;
      return {
        type: 'transfer',
        data: {
          from: data.from_location,
          to: data.to_location,
          duration: data.duration_label,
          car: {
            name: data.car_type,
            driver: data.car_model_name,
            rating: data.ratings,
            seats: data.total_seat,
            bags: data.total_bag,
            fuel: data.fuel_type,
            image: data.car_image,
          },
        },
      };
    }
    case 'hotel': {
      const data = item.data as HolidayHotelItemData;
      return {
        type: 'hotel',
        data: {
          name: data.hotel_name,
          city: data.location,
          checkIn: data.check_in_label,
          checkOut: data.check_out_label,
          roomType: data.room_type,
          includes: data.inclusions ?? [],
          image: data.image,
          nights: data.nights ?? 0,
        },
      };
    }
    case 'activity': {
      const data = item.data as HolidayActivityItemData;
      return {
        type: 'activity',
        data: {
          title: data.name,
          description: data.details,
          image: data.image,
        },
      };
    }
    case 'meal': {
      const data = item.data as HolidayMealItemData;
      return {
        type: 'meal',
        data: {
          mealType: data.meal_type,
          description: data.note ?? data.meal_type,
        },
      };
    }
    default:
      return null;
  }
}

export function mapFarePreviewToSummary(
  fare: HolidayFarePreview | null,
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
    otherServices.push({ name: 'HOLIDAY_DETAILS.TAXES_FEES', amount: fare.taxes_fees });
  }
  if (fare.platform_fee) {
    otherServices.push({ name: 'HOLIDAY_DETAILS.PLATFORM_FEES', amount: fare.platform_fee });
  }
  if (fare.other_services) {
    otherServices.push({ name: 'HOLIDAY_DETAILS.OTHER_SERVICES', amount: fare.other_services });
  }
  if (fare.insurance_amount) {
    otherServices.push({ name: 'HOLIDAY_DETAILS.INSURANCE', amount: fare.insurance_amount });
  }

  return {
    baseFare: { 'HOLIDAY_DETAILS.ADULTS': fare.base_fare },
    baseFareTranslateParams: { count: adultsCount ?? fare.adults },
    otherServices,
    discounts: {
      percentage: fare.discount_percentage ?? 0,
      amount: fare.discount_amount ?? 0,
    },
    totalCost: fare.total_amount,
    currency: fare.currency || 'SAR',
  };
}

export function resolveDefaultInsurancePlanId(
  plans: Array<{ id: number; is_default?: boolean; is_mandatory?: boolean }> | null | undefined,
): number | null {
  if (!plans?.length) return null;
  const mandatory = plans.find((plan) => plan.is_mandatory);
  if (mandatory) return mandatory.id;
  const fallback = plans.find((plan) => plan.is_default);
  return fallback?.id ?? plans[0].id;
}

function toTravelerPersonalData(
  data: HolidayTravelerPersonalData,
): TravelerPersonalData {
  return {
    title: data.title,
    first_name: data.first_name,
    middle_name: data.middle_name ?? undefined,
    last_name: data.last_name,
    date_of_birth: data.date_of_birth,
    gender: data.gender,
    nationality: data.nationality
      ? {
          id: data.nationality.id,
          iso_code: data.nationality.iso_code,
          name: data.nationality.name,
        }
      : undefined,
    country_of_residence: data.country_of_residence
      ? {
          id: data.country_of_residence.id,
          iso_code: data.country_of_residence.iso_code,
          name: data.country_of_residence.name,
        }
      : undefined,
    mobile_number: data.mobile_number,
    email: data.email,
    identity_type: data.identity_type,
    identity_number: data.identity_number,
    identity_issuing_country: data.identity_issuing_country
      ? {
          id: data.identity_issuing_country.id,
          iso_code: data.identity_issuing_country.iso_code,
          name: data.identity_issuing_country.name,
        }
      : undefined,
    identity_expiry_date: data.identity_expiry_date,
    identity_issue_date: data.identity_issue_date,
  };
}

export function travelerDisplayName(item: TravelerFormItem): string {
  return [item.first_name, item.last_name].filter(Boolean).join(' ').trim() || item.email;
}

export function mapHolidayTravelersToFormItems(
  travelers: Array<{
    id: number;
    type?: string;
    name?: string;
    email?: string;
    has_complete_profile?: boolean;
    data: HolidayTravelerPersonalData | null;
  }>,
  selectedIds: (string | number)[],
): TravelerFormItem[] {
  const selected = selectedIds.map(String);
  return travelers
    .filter((traveler): traveler is typeof traveler & { data: HolidayTravelerPersonalData } =>
      selected.includes(String(traveler.id)) && traveler.data != null,
    )
    .map((traveler) =>
      mapApiTravelerToFormItem({
        id: traveler.id,
        type: traveler.type === 'family_member' ? 'family_member' : 'user',
        name: traveler.name,
        email: traveler.email,
        has_complete_profile: traveler.has_complete_profile,
        data: toTravelerPersonalData(traveler.data),
      }),
    );
}

export function mapPackageHeaderToCard(
  header: HolidayPackageHeader | null,
  gallery?: HolidayGallery | null,
): BookingCardData {
  return {
    name: header?.name ?? '',
    location: header?.location ?? '',
    checkIn: header?.date_range?.from_label ?? '',
    checkOut: header?.date_range?.to_label ?? '',
    policy: header?.refund_label ?? '',
    policyStatus: header?.policy_label ?? '',
    isRefundable: header?.is_refundable,
    isInPolicy: header?.is_in_policy,
    image: gallery?.primary ?? '',
    duration: header?.duration_badge,
  };
}

export const HOLIDAY_TAB_I18N: Record<string, string> = {
  itinerary: 'HOLIDAY_DETAILS.TABS.ITINERARY',
  flight: 'HOLIDAY_DETAILS.TABS.FLIGHT',
  transfer: 'HOLIDAY_DETAILS.TABS.TRANSFER',
  hotel: 'HOLIDAY_DETAILS.TABS.HOTEL',
  activities: 'HOLIDAY_DETAILS.TABS.ACTIVITIES',
  policy: 'HOLIDAY_DETAILS.TABS.POLICY',
  summary: 'HOLIDAY_DETAILS.TABS.SUMMARY',
};
