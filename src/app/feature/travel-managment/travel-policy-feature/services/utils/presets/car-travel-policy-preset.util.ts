import type { CabRuleApi } from '../../models/travel-policy-api.model';

export function mapCarBookingRulesPreset(
  rule: CabRuleApi | null,
): Record<string, unknown> | null {
  if (!rule) {
    return null;
  }

  return { advanced_booking_days: rule.advanced_booking_days };
}

export function mapCarBudgetPreset(rule: CabRuleApi | null): Record<string, unknown> | null {
  if (!rule) {
    return null;
  }

  return {
    global_budget: Number(rule.budget ?? 0),
    return_budget_unit: rule.budget_unit ?? '',
    budget_flexibility_budget: rule.budget_flexibility_budget ?? '',
    budget_flexibility_budget_unit: rule.budget_flexibility_budget_unit ?? '',
  };
}

export function mapCarApprovalPreset(rule: CabRuleApi | null): Record<string, unknown> | null {
  return (rule ?? null) as Record<string, unknown> | null;
}
