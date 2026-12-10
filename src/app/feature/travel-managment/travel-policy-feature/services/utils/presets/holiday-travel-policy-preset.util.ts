import type { HolidayServiceData } from '../../models/travel-policy-payload.model';
import type { SectorsPolicyFormValue } from '../../models/travel-policy-lta-metadata.model';
import type {
  HolidayRuleApi,
  TravelPolicyExceptionsApi,
  TravelPolicyMetadataApi,
  TravelPolicyServiceApi,
} from '../../models/travel-policy-api.model';

export interface NormalizedHolidayPolicy {
  package_type?: string;
  fare_type?: string;
  advanced_booking_days?: number;
  lta_period?: string;
  lta_sectors_allowed?: number;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  exceptions?: TravelPolicyExceptionsApi;
}

type HolidayServiceWithData = TravelPolicyServiceApi & {
  service_data?: Partial<HolidayServiceData>;
  holiday_package_rule?: HolidayRuleApi;
};

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      return String(value);
    }
  }
  return undefined;
}

function firstNumber(...values: unknown[]): number | undefined {
  for (const value of values) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return undefined;
}

function firstBoolean(...values: unknown[]): boolean | undefined {
  for (const value of values) {
    if (value === undefined || value === null) {
      continue;
    }
    return Boolean(value);
  }
  return undefined;
}

function readServiceData(service: HolidayServiceWithData): Partial<HolidayServiceData> | undefined {
  const data = service.service_data;
  if (!data || typeof data !== 'object') {
    return undefined;
  }
  return data;
}

function readMetadataApproval(meta: TravelPolicyMetadataApi | undefined): Partial<HolidayRuleApi> {
  if (!meta) {
    return {};
  }

  return {
    in_policy: meta.in_policy,
    out_of_policy: meta.out_of_policy,
    wallet_allowed: meta.wallet_allowed,
    out_of_policy_payment_staff: meta.out_of_policy_payment_staff,
    out_of_policy_payment_corporate: meta.out_of_policy_payment_corporate,
  };
}

export function normalizeHolidayTravelPolicyService(
  service: TravelPolicyServiceApi | undefined,
): NormalizedHolidayPolicy | null {
  if (!service) {
    return null;
  }

  const typed = service as HolidayServiceWithData;
  const rule = typed.holiday_rule ?? typed.holiday_package_rule;
  const meta = typed.metadata;
  const data = readServiceData(typed);
  const metaApproval = readMetadataApproval(meta);

  const normalized: NormalizedHolidayPolicy = {
    package_type: firstString(rule?.package_type, data?.package_type, meta?.package_type),
    fare_type: firstString(rule?.fare_type, data?.fare_type, meta?.fare_type),
    advanced_booking_days: firstNumber(
      rule?.advanced_booking_days,
      data?.advanced_booking_days,
      meta?.advance_booking_days,
    ),
    lta_period: firstString(rule?.lta_period, data?.lta_period, meta?.lta_period),
    lta_sectors_allowed: firstNumber(
      rule?.lta_sectors_allowed,
      data?.lta_sectors_allowed,
      meta?.lta_sectors_allowed,
    ),
    in_policy: firstString(rule?.in_policy, data?.in_policy, metaApproval.in_policy),
    out_of_policy: firstString(rule?.out_of_policy, data?.out_of_policy, metaApproval.out_of_policy),
    wallet_allowed: firstString(
      rule?.wallet_allowed,
      data?.wallet_allowed,
      metaApproval.wallet_allowed,
    ),
    out_of_policy_payment_staff: firstBoolean(
      rule?.out_of_policy_payment_staff,
      data?.out_of_policy_payment_staff,
      metaApproval.out_of_policy_payment_staff,
    ),
    out_of_policy_payment_corporate: firstBoolean(
      rule?.out_of_policy_payment_corporate,
      data?.out_of_policy_payment_corporate,
      metaApproval.out_of_policy_payment_corporate,
    ),
    exceptions: typed.exceptions ?? data?.exceptions,
  };

  const hasPolicyFields =
    !!normalized.package_type ||
    !!normalized.fare_type ||
    normalized.advanced_booking_days != null ||
    !!normalized.lta_period ||
    normalized.lta_sectors_allowed != null ||
    !!normalized.in_policy ||
    !!normalized.exceptions?.country_id?.length;

  return hasPolicyFields ? normalized : null;
}

export function mapHolidayLtaToSectorsPreset(
  data: NormalizedHolidayPolicy | null,
): SectorsPolicyFormValue | null {
  if (!data?.lta_period && data?.lta_sectors_allowed == null) {
    return null;
  }

  return {
    enabled: true,
    lta_period: data.lta_period ?? '',
    lta_sectors_allowed:
      data.lta_sectors_allowed != null ? String(data.lta_sectors_allowed) : '',
  };
}

export function mapHolidayBookingFarePreset(
  data: NormalizedHolidayPolicy | null,
): Record<string, unknown> | null {
  if (!data?.package_type && !data?.fare_type) {
    return null;
  }

  return {
    package_type: data.package_type ?? '',
    fare_type: data.fare_type ?? '',
  };
}

export function mapHolidayBookingRulesPreset(
  data: NormalizedHolidayPolicy | null,
): Record<string, unknown> | null {
  if (data?.advanced_booking_days == null) {
    return null;
  }

  return { advanced_booking_days: data.advanced_booking_days };
}

export function mapHolidayApprovalPreset(
  data: NormalizedHolidayPolicy | null,
): Record<string, unknown> | null {
  if (!data?.in_policy && !data?.out_of_policy && !data?.wallet_allowed) {
    return null;
  }

  return {
    in_policy: data.in_policy ?? '',
    out_of_policy: data.out_of_policy ?? '',
    wallet_allowed: data.wallet_allowed ?? '',
    out_of_policy_payment_staff: data.out_of_policy_payment_staff ?? false,
    out_of_policy_payment_corporate: data.out_of_policy_payment_corporate ?? false,
  };
}

export function resolveHolidayServiceView(
  service: TravelPolicyServiceApi | undefined,
): NormalizedHolidayPolicy | null {
  return normalizeHolidayTravelPolicyService(service);
}
