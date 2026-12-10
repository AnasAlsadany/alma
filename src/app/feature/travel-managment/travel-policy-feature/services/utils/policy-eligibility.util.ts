import type { TravelPolicyEligibility } from '../models/travel-policy-api.model';

export type EligibilitySelectionMode = 'employees' | 'grades';

export function isGradeEligibility(item: TravelPolicyEligibility): boolean {
  const type = `${item.type ?? ''} ${item.eligible_entity?.type ?? ''}`.toLowerCase();
  return type.includes('grade');
}

export function eligibilityEntityId(item: TravelPolicyEligibility): number {
  return item.eligible_entity?.id ?? item.id;
}

export function splitEligibilitiesFromPolicy(
  eligibilities: TravelPolicyEligibility[] | undefined,
): {
  mode: EligibilitySelectionMode;
  employeeIds: number[];
  gradeIds: number[];
} {
  const list = eligibilities ?? [];
  const gradeIds = list.filter(isGradeEligibility).map(eligibilityEntityId);
  const employeeIds = list.filter((item) => !isGradeEligibility(item)).map(eligibilityEntityId);

  if (gradeIds.length > 0) {
    return { mode: 'grades', employeeIds: [], gradeIds };
  }

  return {
    mode: 'employees',
    employeeIds,
    gradeIds: [],
  };
}

export function employeeDisplayName(employee: {
  name?: string;
  full_name?: string;
  email?: string;
  id: number;
}): string {
  return employee.full_name ?? employee.name ?? employee.email ?? String(employee.id);
}
