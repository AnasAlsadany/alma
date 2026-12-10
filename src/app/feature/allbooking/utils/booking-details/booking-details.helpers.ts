import type { BaseFare } from '../../../../shared/components/cards/fars-card-details/fars-card-details.component';
import {
  isCabBookingDetails,
  isCruiseBookingDetails,
  isExcursionBookingDetails,
  isHolidayBookingDetails,
  isHotelBookingDetails,
  isInsuranceBookingDetails,
  isTrainBookingDetails,
  isVisaBookingDetails,
} from '../../models/booking-details.models';
import {
  BOOKING_UI_STATUS,
  DEFAULT_CAB_SUBTYPE,
  DEFAULT_CURRENCY,
  FLIGHT_SEGMENT_TITLES,
  USER_ROLES,
  type BookingUiStatus,
} from '../../constants/booking-details.constants';
import type {
  BookingDetailsFareSummaryView,
  BookingDetailsUserRoleState,
  BookingDetailsViewModel,
} from '../../models/booking-details.view-model';

export function toDisplayValue(value: unknown): string {
  if (value == null) {
    return '';
  }
  return String(value);
}

export function isGroundBookingServiceType(serviceType: string): boolean {
  return (
    isHotelBookingDetails(serviceType) ||
    isCabBookingDetails(serviceType) ||
    isTrainBookingDetails(serviceType) ||
    isCruiseBookingDetails(serviceType) ||
    isHolidayBookingDetails(serviceType) ||
    isVisaBookingDetails(serviceType) ||
    isInsuranceBookingDetails(serviceType) ||
    isExcursionBookingDetails(serviceType)
  );
}

export function resolveUserRole(
  user: { role?: string } | null | undefined,
): BookingDetailsUserRoleState {
  const role = user?.role;

  if (role === USER_ROLES.SUPER_ADMIN) {
    return { isAdmin: true, isCorporate: false };
  }

  if (role === USER_ROLES.CORPORATE_ADMIN) {
    return { isAdmin: false, isCorporate: true };
  }

  return { isAdmin: false, isCorporate: false };
}

export function parseFareSummary(
  booking: BookingDetailsViewModel,
): BookingDetailsFareSummaryView | null {
  return booking.fareSummary ?? null;
}

export function parseBaseFare(summary: BookingDetailsFareSummaryView | null): BaseFare {
  const base = summary?.baseFare;

  if (base != null && typeof base === 'object' && !Array.isArray(base)) {
    return base;
  }

  if (typeof base === 'number') {
    return { adult: base };
  }

  return {};
}

export function resolveFlightSegmentTitle(
  segmentIndex: number,
  segmentCount: number,
): string {
  if (segmentCount <= 1) {
    return '';
  }

  return segmentIndex === 0
    ? FLIGHT_SEGMENT_TITLES.DEPARTURE
    : FLIGHT_SEGMENT_TITLES.RETURN;
}

export function resolveCabServiceSubtype(booking: BookingDetailsViewModel): string {
  const cabType = booking._cabType;
  return typeof cabType === 'string' && cabType.length > 0
    ? cabType
    : DEFAULT_CAB_SUBTYPE;
}

export function normalizeApiBookingStatus(
  status: string | undefined,
): string {
  return status?.trim().toLowerCase() ?? '';
}

export function matchesApiBookingStatus(
  status: string | undefined,
  ...expected: readonly string[]
): boolean {
  const normalized = normalizeApiBookingStatus(status);
  return expected.some((value) => normalized === value.trim().toLowerCase());
}

export function isApiDraftBookingStatus(status: string | undefined): boolean {
  return matchesApiBookingStatus(status, 'draft', 'hold');
}

export function isApiBookedBookingStatus(status: string | undefined): boolean {
  return matchesApiBookingStatus(
    status,
    'completed',
    'booked',
    'confirmed',
  );
}

export function isApiCancelledBookingStatus(status: string | undefined): boolean {
  return matchesApiBookingStatus(status, 'cancelled');
}

export function resolveDraftActionLabel(
  rawStatus: string | undefined,
  deleteTripLabel: string,
): string {
  return isApiDraftBookingStatus(rawStatus) ? deleteTripLabel : '';
}

export function resolveFareCurrency(currency: string | undefined): string {
  return currency && currency.length > 0 ? currency : DEFAULT_CURRENCY;
}

export function isUiStatus(
  status: string,
  expected: BookingUiStatus,
): boolean {
  return status === expected;
}

export function asBookingViewModel(
  data: Record<string, unknown>,
): BookingDetailsViewModel {
  return data as BookingDetailsViewModel;
}
