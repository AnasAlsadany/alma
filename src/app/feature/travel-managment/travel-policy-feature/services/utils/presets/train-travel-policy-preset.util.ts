import type { AllowBudgetClassDetail } from '../../models/travel-policy-form.model';
import type {
  TravelPolicyServiceApi,
  TrainPreferredProviderApi,
} from '../../models/travel-policy-api.model';
import type {
  FlightExceptionAllowBudget,
  FlightExceptionAllowClass,
  FlightExceptionRoute,
  TrainExceptionEntry,
} from '../../models/travel-policy-payload.model';

import {
  type FlightExceptionFormPreset,
  type NormalizedExceptionRoute,
  normalizeExceptionTripForForm,
} from './flight-travel-policy-preset.util';

export interface TrainScopePreset extends Record<string, unknown> {
  fare_class?: string;
  fare_type?: string;
  fare_categories?: string[];
  preferred_train_providers?: string[];
  advanced_booking_days?: number;
  budget_flexibility?: { budget?: number | string; budget_unit?: string };
  budget_flexibility_budget?: number | string;
  budget_flexibility_budget_unit?: string;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  lta_period?: string;
  lta_sectors_allowed?: number;
}

type TrainServiceWithData = TravelPolicyServiceApi & {
  service_data?: Record<string, unknown>;
};

function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function toTrimmedString(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  const str = String(value).trim();
  return str || undefined;
}

function readServiceData(
  service: TravelPolicyServiceApi | undefined,
): Record<string, unknown> | undefined {
  const data = (service as TrainServiceWithData | undefined)?.service_data;
  return data && typeof data === 'object' ? data : undefined;
}

function normalizeProviders(
  providers: TrainPreferredProviderApi[] | undefined,
  fallback?: unknown,
): string[] | undefined {
  if (Array.isArray(providers) && providers.length > 0) {
    return providers
      .map((entry) => {
        const obj = entry as unknown as Record<string, unknown>;
        return String(
          obj['provider'] ?? obj['name'] ?? obj['code'] ?? obj['id'] ?? '',
        ).trim();
      })
      .filter((value) => value.length > 0);
  }

  if (Array.isArray(fallback) && fallback.length > 0) {
    return fallback.map((entry) => {
      if (entry && typeof entry === 'object') {
        const obj = entry as unknown as Record<string, unknown>;
        return String(obj['provider'] ?? obj['name'] ?? obj['code'] ?? obj['id'] ?? '').trim();
      }
      return String(entry);
    });
  }

  return undefined;
}

function normalizeFareCategories(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  return value.map((entry) => String(entry));
}

export function mapTrainScopePresetFromApi(
  service: TravelPolicyServiceApi | undefined,
): TrainScopePreset | undefined {
  if (!service) {
    return undefined;
  }

  const rule = service.train_rule;
  const serviceData = readServiceData(service);

  const flatRule: Record<string, unknown> = rule
    ? { ...(rule as unknown as Record<string, unknown>) }
    : {};
  const flatData: Record<string, unknown> = serviceData ? { ...serviceData } : {};

  const merged: Record<string, unknown> = { ...flatRule, ...flatData };

  const preset: TrainScopePreset = { ...merged };

  const fareCategories = normalizeFareCategories(
    merged['fare_categories'] ?? merged['fare_category'],
  );
  if (fareCategories?.length) {
    preset.fare_categories = fareCategories;
  } else {
    delete preset.fare_categories;
  }

  const providers = normalizeProviders(
    service.train_preferred_providers,
    serviceData?.['preferred_train_providers'],
  );
  if (providers?.length) {
    preset.preferred_train_providers = providers;
  }

  const nestedFlex = merged['budget_flexibility'];
  if (nestedFlex && typeof nestedFlex === 'object') {
    const flex = nestedFlex as Record<string, unknown>;
    preset.budget_flexibility = {
      budget: (flex['budget'] as number | string | undefined) ?? undefined,
      budget_unit: toTrimmedString(flex['budget_unit']),
    };
  } else if (
    merged['budget_flexibility_budget'] != null ||
    merged['budget_flexibility_budget_unit'] != null
  ) {
    preset.budget_flexibility = {
      budget: (merged['budget_flexibility_budget'] as number | string | null) ?? undefined,
      budget_unit: toTrimmedString(merged['budget_flexibility_budget_unit']),
    };
  }

  const ltaPeriod = toTrimmedString(merged['lta_period']);
  if (ltaPeriod) {
    preset.lta_period = ltaPeriod;
  }
  const ltaSectors = toNumber(merged['lta_sectors_allowed']);
  if (ltaSectors != null) {
    preset.lta_sectors_allowed = ltaSectors;
  }

  return Object.keys(preset).length > 0 ? preset : undefined;
}

function normalizeRoute(route: unknown): NormalizedExceptionRoute | null {
  if (!route || typeof route !== 'object') {
    return null;
  }
  const value = route as Partial<FlightExceptionRoute> & Record<string, unknown>;
  const fromId = toNumber(value.from_id);
  const toId = toNumber(value.to_id);
  if (fromId == null || toId == null || fromId <= 0 || toId <= 0) {
    return null;
  }
  return {
    from_id: fromId,
    to_id: toId,
    budget: toNumber(value.budget) ?? 0,
    trip: normalizeExceptionTripForForm(value.trip as string | undefined),
  };
}

function mapAllowBudgetClass(
  entry: TrainExceptionEntry | undefined,
): AllowBudgetClassDetail | null {
  if (!entry?.allow_budget && !entry?.allow_class) {
    return null;
  }

  const budget = entry.allow_budget as FlightExceptionAllowBudget | undefined;
  const klass = entry.allow_class as FlightExceptionAllowClass | undefined;

  const budgetHours = toNumber(budget?.max_hour) ?? 0;
  const budgetAmount = toNumber(budget?.budget) ?? 0;
  const classHours = toNumber(klass?.max_hour) ?? 0;
  const classValue = toTrimmedString(klass?.class) ?? '';

  if (!budgetHours && !budgetAmount && !classHours && !classValue) {
    return null;
  }

  return {
    enabled: true,
    allow_budget_hours: budgetHours,
    allow_budget_amount: budgetAmount,
    allow_class_hours: classHours,
    allow_class_value: classValue,
  };
}

function mapExceptionEntryToPreset(
  entry: TrainExceptionEntry | undefined,
): FlightExceptionFormPreset | null {
  if (!entry) {
    return null;
  }

  const routes = Array.isArray(entry.route)
    ? entry.route
        .map((route) => normalizeRoute(route))
        .filter((route): route is NormalizedExceptionRoute => route != null)
    : [];

  const allowBudgetClass = mapAllowBudgetClass(entry);
  if (routes.length === 0 && allowBudgetClass == null) {
    return null;
  }

  return {
    enabled: true,
    routes,
    allowBudgetClass,
  };
}

export function mapTrainExceptionsPresetFromApi(
  service: TravelPolicyServiceApi | undefined,
): FlightExceptionFormPreset[] {
  if (!service) {
    return [];
  }

  const candidates: unknown[] = [
    (service as unknown as { exceptions?: unknown }).exceptions,
    readServiceData(service)?.['exceptions'],
  ];

  const raw = candidates.find((value) => Array.isArray(value)) as unknown[] | undefined;
  if (!raw) {
    return [];
  }

  return raw
    .map((entry) => mapExceptionEntryToPreset(entry as TrainExceptionEntry))
    .filter((preset): preset is FlightExceptionFormPreset => preset != null);
}

export function trainServiceHasData(service: TravelPolicyServiceApi | undefined): boolean {
  return mapTrainScopePresetFromApi(service) != null;
}
