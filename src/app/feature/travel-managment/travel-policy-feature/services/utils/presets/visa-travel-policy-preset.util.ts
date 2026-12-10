import type { VisaServiceData } from '../../models/travel-policy-payload.model';
import type {
  TravelPolicyMetadataApi,
  VisaPreferredDestinationApi,
  VisaRuleApi,
  TravelPolicyServiceApi,
} from '../../models/travel-policy-api.model';

export interface NormalizedVisaPolicy {
  visa_type?: string;
  preferred_destinations?: string[];
  advanced_booking_days?: number;
  budget_flexibility_budget?: string | number;
  budget_flexibility_budget_unit?: string;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

type VisaServiceWithData = TravelPolicyServiceApi & {
  service_data?: Partial<VisaServiceData>;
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

function readServiceData(service: VisaServiceWithData): Partial<VisaServiceData> | undefined {
  const data = service.service_data;
  if (!data || typeof data !== 'object') {
    return undefined;
  }
  return data;
}

function resolvePreferredDestinations(
  data: Partial<VisaServiceData> | undefined,
  destinations: VisaPreferredDestinationApi[] | undefined,
): string[] | undefined {
  if (data?.preferred_destinations?.length) {
    return data.preferred_destinations.map(String);
  }

  if (destinations?.length) {
    return destinations.map((row) => row.destination);
  }

  return undefined;
}

function readMetadataApproval(meta: TravelPolicyMetadataApi | undefined): Partial<VisaRuleApi> {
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

export function normalizeVisaTravelPolicyService(
  service: TravelPolicyServiceApi | undefined,
): NormalizedVisaPolicy | null {
  if (!service) {
    return null;
  }

  const typed = service as VisaServiceWithData;
  const rule = typed.visa_rule;
  const meta = typed.metadata;
  const data = readServiceData(typed);
  const metaApproval = readMetadataApproval(meta);
  const flexibility = data?.budget_flexibility;

  const normalized: NormalizedVisaPolicy = {
    visa_type: firstString(rule?.visa_type, data?.visa_type),
    preferred_destinations: resolvePreferredDestinations(
      data,
      typed.visa_preferred_destinations,
    ),
    advanced_booking_days: firstNumber(
      rule?.advanced_booking_days,
      data?.advanced_booking_days,
      meta?.advance_booking_days,
    ),
    budget_flexibility_budget:
      rule?.budget_flexibility_budget ?? flexibility?.budget,
    budget_flexibility_budget_unit:
      rule?.budget_flexibility_budget_unit ?? flexibility?.budget_unit,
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
  };

  const hasPolicyFields =
    !!normalized.visa_type ||
    !!normalized.preferred_destinations?.length ||
    normalized.advanced_booking_days != null ||
    normalized.budget_flexibility_budget != null ||
    !!normalized.in_policy;

  return hasPolicyFields ? normalized : null;
}

export function mapVisaBookingFarePreset(
  data: NormalizedVisaPolicy | null,
): Record<string, unknown> | null {
  if (!data?.visa_type && !data?.preferred_destinations?.length) {
    return null;
  }

  return {
    visa_type: data.visa_type ?? '',
    fare_class: data.visa_type ?? '',
    preferred_destinations: data.preferred_destinations ?? [],
  };
}

export function mapVisaBookingRulesPreset(
  data: NormalizedVisaPolicy | null,
): Record<string, unknown> | null {
  if (data?.advanced_booking_days == null) {
    return null;
  }

  return { advanced_booking_days: data.advanced_booking_days };
}

export function mapVisaBudgetPreset(
  data: NormalizedVisaPolicy | null,
): Record<string, unknown> | null {
  if (data?.budget_flexibility_budget == null && !data?.budget_flexibility_budget_unit) {
    return null;
  }

  return {
    budget_flexibility: {
      budget: data.budget_flexibility_budget ?? 0,
      budget_unit: data.budget_flexibility_budget_unit ?? '',
    },
    budget_flexibility_budget: data.budget_flexibility_budget ?? 0,
    budget_flexibility_budget_unit: data.budget_flexibility_budget_unit ?? '',
  };
}

export function mapVisaApprovalPreset(
  data: NormalizedVisaPolicy | null,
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
