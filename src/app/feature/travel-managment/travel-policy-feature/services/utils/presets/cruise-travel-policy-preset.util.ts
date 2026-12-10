import type {
  CruisePreferredShipApi,
  CruiseRuleApi,
  TravelPolicyExceptionsApi,
  TravelPolicyServiceApi,
} from '../../models/travel-policy-api.model';
import type { CruiseExceptionFormValue } from '../mapper/cruise-travel-policy-payload.builder';
import { mapLtaFieldsToSectorsPreset } from '../mapper/sectors-policy-payload.util';

export interface CruiseExceptionPresetItem {
  country_id?: number;
  city_id?: number;
  budget: number;
  budget_unit?: string;
}

export function mapCruiseBookingFarePreset(
  rule: CruiseRuleApi | null | undefined,
  ships: CruisePreferredShipApi[] | undefined,
): Record<string, unknown> | null {
  if (!rule) {
    return null;
  }

  return {
    fare_class: rule.fare_class ?? '',
    fare_type: rule.fare_type ?? '',
    preferred_cruise_ships: (ships ?? []).map((row) => row.ship),
  };
}

export function mapCruiseBookingRulesPreset(
  rule: CruiseRuleApi | null | undefined,
): Record<string, unknown> | null {
  if (!rule) {
    return null;
  }

  return { advanced_booking_days: rule.advanced_booking_days };
}

export function mapCruiseBudgetPreset(
  rule: CruiseRuleApi | null | undefined,
): Record<string, unknown> | null {
  if (!rule) {
    return null;
  }

  return {
    return: {
      first_budget: rule.return_first_budget,
      first_comparison: rule.return_first_comparison,
      second_comparison: rule.return_second_comparison,
      second_budget: rule.return_second_budget,
      budget_unit: rule.return_budget_unit,
    },
    one_way: {
      first_budget: rule.one_way_first_budget,
      first_comparison: rule.one_way_first_comparison,
      second_comparison: rule.one_way_second_comparison,
      second_budget: rule.one_way_second_budget,
      budget_unit: rule.one_way_budget_unit,
    },
    budget_flexibility: {
      budget: rule.budget_flexibility_budget,
      budget_unit: rule.budget_flexibility_budget_unit,
    },
  };
}

export function mapCruiseApprovalPreset(
  rule: CruiseRuleApi | null | undefined,
): Record<string, unknown> | null {
  return (rule ?? null) as Record<string, unknown> | null;
}

export function mapCruiseSectorsPreset(
  rule: CruiseRuleApi | null | undefined,
): ReturnType<typeof mapLtaFieldsToSectorsPreset> {
  return mapLtaFieldsToSectorsPreset(rule);
}

export function mapCruiseExceptionsFromApi(
  ex: TravelPolicyExceptionsApi | undefined,
): CruiseExceptionPresetItem[] {
  if (!ex?.country_id?.length || !ex?.city_id?.length) {
    return [];
  }

  const budget = Number(ex.budget ?? 0);
  const budgetUnit = ex.budget_unit ?? 'fixed_amount';
  const rows: CruiseExceptionPresetItem[] = [];

  ex.country_id.forEach((countryId, index) => {
    const cityId = ex.city_id?.[index];
    if (cityId == null) {
      return;
    }
    rows.push({
      country_id: countryId,
      city_id: cityId,
      budget,
      budget_unit: budgetUnit,
    });
  });

  return rows;
}

export function mapCruiseExceptionsToPayload(
  items: CruiseExceptionPresetItem[],
): CruiseExceptionFormValue[] {
  return items
    .filter((item): item is CruiseExceptionPresetItem & { country_id: number; city_id: number } =>
      item.country_id != null && item.city_id != null,
    )
    .map((item) => ({
      country_id: item.country_id,
      city_id: item.city_id,
      budget: item.budget,
      budget_unit: item.budget_unit ?? 'fixed_amount',
    }));
}

export function readCruiseExceptionsFromService(
  service: TravelPolicyServiceApi | undefined,
): CruiseExceptionPresetItem[] {
  return mapCruiseExceptionsFromApi(service?.exceptions);
}
