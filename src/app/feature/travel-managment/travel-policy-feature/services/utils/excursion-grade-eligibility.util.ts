import type { GradeApi } from '../models/policy-eligibility-api.model';

export function gradeEligibilityLabels(
  gradeIds: (string | number)[],
  grades: GradeApi[],
): string[] {
  return gradeIds
    .map((id) => {
      const numericId = Number(id);
      if (Number.isNaN(numericId)) {
        return null;
      }
      const grade = grades.find((g) => g.id === numericId);
      const name = grade?.name?.trim();
      return name || null;
    })
    .filter((label): label is string => !!label);
}

export function gradeIdsFromEligibilityLabels(
  labels: string[] | undefined,
  grades: GradeApi[],
): number[] {
  if (!labels?.length) {
    return [];
  }

  return labels
    .map((label) => {
      const normalized = label.trim().toLowerCase();
      const grade = grades.find((g) => (g.name ?? '').trim().toLowerCase() === normalized);
      return grade?.id;
    })
    .filter((id): id is number => id != null);
}
