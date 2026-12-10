import type { EsimServiceData, EsimServiceExceptions } from '../../models/travel-policy-payload.model';
import type { EsimExceptionFormValue } from '../mapper/esim-travel-policy-payload.builder';
import {
  mapTripBudgetToBudgetCardPreset,
  readTripBudgetFromPolicySources,
} from './policy-trip-budget-preset.util';
import type { SectorsPolicyFormValue } from '../../models/travel-policy-lta-metadata.model';
import type {
  EsimRuleApi,
  TravelPolicyExceptionsApi,
  TravelPolicyMetadataApi,
  TravelPolicyServiceApi,
} from '../../models/travel-policy-api.model';
import { mapLtaFieldsToSectorsPreset } from '../mapper/sectors-policy-payload.util';

export interface NormalizedEsimPolicy {
  coverage_type?: string;
  data_plan?: string;
  fare_type?: string;
  advanced_booking_days?: number;
  budget?: ReturnType<typeof readTripBudgetFromPolicySources>;
  budget_flexibility_budget?: string | number;
  budget_flexibility_budget_unit?: string;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  exceptions?: EsimServiceExceptions | TravelPolicyExceptionsApi;
  lta_period?: string;
  lta_sectors_allowed?: number;
}

type EsimServiceWithData = TravelPolicyServiceApi & {
  service_data?: Partial<EsimServiceData>;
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

function parsePolicyBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') {
      return true;
    }
    if (normalized === 'false' || normalized === '0' || normalized === '') {
      return false;
    }
  }
  return Boolean(value);
}

function firstBoolean(...values: unknown[]): boolean | undefined {
  for (const value of values) {
    const parsed = parsePolicyBoolean(value);
    if (parsed !== undefined) {
      return parsed;
    }
  }
  return undefined;
}

function readServiceData(service: EsimServiceWithData): Partial<EsimServiceData> | undefined {
  const data = service.service_data;
  if (!data || typeof data !== 'object') {
    return undefined;
  }
  return data;
}

function readMetadataApproval(meta: TravelPolicyMetadataApi | undefined): {
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
} {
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

export function normalizeEsimTravelPolicyService(
  service: TravelPolicyServiceApi | undefined,
): NormalizedEsimPolicy | null {
  if (!service) {
    return null;
  }

  const typed = service as EsimServiceWithData;
  const rule = typed.esim_rule;
  const meta = typed.metadata;
  const data = readServiceData(typed);
  const metaApproval = readMetadataApproval(meta);
  const flexibility = data?.budget_flexibility ?? rule?.budget_flexibility;

  const normalized: NormalizedEsimPolicy = {
    coverage_type: firstString(rule?.coverage_type, data?.coverage_type),
    data_plan: firstString(rule?.data_plan, data?.data_plan),
    fare_type: firstString(rule?.fare_type, data?.fare_type, meta?.fare_type),
    advanced_booking_days: firstNumber(
      rule?.advanced_booking_days,
      data?.advanced_booking_days,
      meta?.advance_booking_days,
    ),
    budget: readTripBudgetFromPolicySources(data, rule, typed),
    budget_flexibility_budget: flexibility?.budget ?? rule?.budget_flexibility?.budget,
    budget_flexibility_budget_unit:
      flexibility?.budget_unit ?? rule?.budget_flexibility?.budget_unit,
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
    lta_period: firstString(
      (data as { lta_period?: string } | undefined)?.lta_period,
      meta?.lta_period,
    ),
    lta_sectors_allowed: firstNumber(
      (data as { lta_sectors_allowed?: number } | undefined)?.lta_sectors_allowed,
      meta?.lta_sectors_allowed,
    ),
  };

  const hasPolicyFields =
    !!normalized.coverage_type ||
    !!normalized.data_plan ||
    !!normalized.fare_type ||
    normalized.advanced_booking_days != null ||
    !!normalized.budget ||
    normalized.budget_flexibility_budget != null ||
    !!normalized.in_policy ||
    !!normalized.exceptions?.coverage_type ||
    !!normalized.exceptions?.data_plan ||
    normalized.exceptions?.budget_limit != null ||
    !!normalized.lta_period ||
    normalized.lta_sectors_allowed != null;

  return hasPolicyFields ? normalized : null;
}

export function mapEsimLtaToSectorsPreset(
  data: NormalizedEsimPolicy | null,
): SectorsPolicyFormValue | null {
  return mapLtaFieldsToSectorsPreset(data);
}

export function mapEsimExceptionFormValue(
  data: NormalizedEsimPolicy | null,
): EsimExceptionFormValue | null {
  const ex = data?.exceptions;
  if (!ex?.coverage_type && !ex?.data_plan && ex?.budget_limit == null) {
    return null;
  }

  return {
    coverage_type: ex.coverage_type ?? '',
    data_plan: ex.data_plan ?? '',
    budget_limit: ex.budget_limit != null ? Number(ex.budget_limit) : null,
  };
}

export function mapEsimBookingFarePreset(
  data: NormalizedEsimPolicy | null,
): Record<string, unknown> | null {
  if (!data?.coverage_type && !data?.data_plan && !data?.fare_type) {
    return null;
  }

  return {
    coverage_type: data.coverage_type ?? '',
    fare_class: data.coverage_type ?? '',
    data_plan: data.data_plan ?? '',
    fare_type: data.fare_type ?? '',
  };
}

export function mapEsimBookingRulesPreset(
  data: NormalizedEsimPolicy | null,
): Record<string, unknown> | null {
  if (data?.advanced_booking_days == null) {
    return null;
  }

  return { advanced_booking_days: data.advanced_booking_days };
}

export function mapEsimBudgetPreset(
  data: NormalizedEsimPolicy | null,
): Record<string, unknown> | null {
  return mapTripBudgetToBudgetCardPreset(data?.budget, {
    budget: data?.budget_flexibility_budget,
    unit: data?.budget_flexibility_budget_unit,
  });
}

export function mapEsimApprovalPreset(
  data: NormalizedEsimPolicy | null,
): Record<string, unknown> | null {
  if (!data) {
    return null;
  }

  const hasApproval =
    !!data.in_policy ||
    !!data.out_of_policy ||
    !!data.wallet_allowed ||
    data.out_of_policy_payment_staff !== undefined ||
    data.out_of_policy_payment_corporate !== undefined;

  if (!hasApproval) {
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
