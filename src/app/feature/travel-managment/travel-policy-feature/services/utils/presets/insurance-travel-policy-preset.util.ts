import type { InsuranceRuleApi } from '../../models/travel-policy-api.model';

export function mapInsuranceApprovalPreset(
  rule: InsuranceRuleApi | null | undefined,
): Record<string, unknown> | null {
  return (rule ?? null) as Record<string, unknown> | null;
}
