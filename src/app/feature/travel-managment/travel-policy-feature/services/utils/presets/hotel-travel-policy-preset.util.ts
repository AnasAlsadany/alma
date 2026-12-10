import type { TravelPolicyServiceApi } from '../../models/travel-policy-api.model';

function readNestedBudgetFlexibility(
  service: TravelPolicyServiceApi | undefined,
): Record<string, unknown> | null {
  const nested = service?.service_data?.['budget_flexibility'];
  if (!nested || typeof nested !== 'object') {
    return null;
  }
  return nested as Record<string, unknown>;
}

export function mapHotelBudgetPreset(
  service: TravelPolicyServiceApi | undefined,
): Record<string, unknown> | null {
  const rule = service?.hotel_rule;
  if (!rule) {
    return null;
  }

  const nestedFlex = readNestedBudgetFlexibility(service);
  const flexBudget = rule.budget_flexibility_budget ?? nestedFlex?.['budget'];
  const flexUnit = rule.budget_flexibility_budget_unit ?? nestedFlex?.['budget_unit'];

  const preset: Record<string, unknown> = {
    global_budget: rule.global_budget,
  };

  if (flexBudget != null || flexUnit) {
    preset['budget_flexibility'] = {
      budget: flexBudget ?? 0,
      budget_unit: flexUnit ?? '',
    };
    preset['budget_flexibility_budget'] = flexBudget ?? 0;
    preset['budget_flexibility_budget_unit'] = flexUnit ?? '';
  }

  return preset;
}

export function mapHotelApprovalPreset(
  service: TravelPolicyServiceApi | undefined,
): Record<string, unknown> | null {
  return (service?.hotel_rule ?? null) as Record<string, unknown> | null;
}
