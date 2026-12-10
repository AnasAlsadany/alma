export interface TripBudgetPresetSource {
  first_budget?: string | number;
  first_comparison?: string;
  second_budget?: string | number;
  second_comparison?: string;
  budget_unit?: string;
}

export interface BudgetFlexibilityPresetSource {
  budget?: string | number;
  unit?: string;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }
  return value as Record<string, unknown>;
}

function formatBudgetAmount(value: unknown): string {
  if (value === undefined || value === null || value === '') {
    return '';
  }
  const parsed = Number(value);
  if (!Number.isNaN(parsed)) {
    return String(parsed);
  }
  return String(value).trim();
}

function parseTripBudgetRecord(record: Record<string, unknown>): TripBudgetPresetSource | undefined {
  const firstBudget = record['first_budget'];
  const firstComparison = record['first_comparison'];
  const secondBudget = record['second_budget'];
  const secondComparison = record['second_comparison'];
  const budgetUnit = record['budget_unit'];

  const hasValue =
    formatBudgetAmount(firstBudget) !== '' ||
    (firstComparison != null && String(firstComparison).trim() !== '') ||
    formatBudgetAmount(secondBudget) !== '' ||
    (secondComparison != null && String(secondComparison).trim() !== '');

  if (!hasValue) {
    return undefined;
  }

  return {
    first_budget: formatBudgetAmount(firstBudget),
    first_comparison: firstComparison != null ? String(firstComparison) : undefined,
    second_budget: formatBudgetAmount(secondBudget),
    second_comparison: secondComparison != null ? String(secondComparison) : undefined,
    budget_unit: budgetUnit != null ? String(budgetUnit) : undefined,
  };
}

export function readTripBudgetFromPolicySources(
  ...sources: unknown[]
): TripBudgetPresetSource | undefined {
  for (const source of sources) {
    const record = asRecord(source);
    if (!record) {
      continue;
    }

    const parsed = parseTripBudgetRecord(record);
    if (parsed) {
      return parsed;
    }

    const nested = record['budget'];
    const nestedRecord = asRecord(nested);
    if (nestedRecord) {
      const nestedParsed = parseTripBudgetRecord(nestedRecord);
      if (nestedParsed) {
        return nestedParsed;
      }
    }
  }

  return undefined;
}

export function mapTripBudgetToBudgetCardPreset(
  budget: TripBudgetPresetSource | undefined,
  flexibility: BudgetFlexibilityPresetSource | undefined,
): Record<string, unknown> | null {
  const flexBudget = flexibility?.budget;
  const flexUnit = flexibility?.unit;

  if (!budget && flexBudget == null && !flexUnit) {
    return null;
  }

  const preset: Record<string, unknown> = {
    budget_flexibility_budget: flexBudget != null ? formatBudgetAmount(flexBudget) : '',
    budget_flexibility_budget_unit: flexUnit != null ? String(flexUnit) : '',
  };

  if (budget) {
    const returnBlock = {
      first_budget: formatBudgetAmount(budget.first_budget),
      first_comparison: budget.first_comparison ?? '',
      second_comparison: budget.second_comparison ?? '',
      second_budget: formatBudgetAmount(budget.second_budget),
      budget_unit: budget.budget_unit ?? '',
    };

    preset['return'] = returnBlock;
    preset['return_first_budget'] = returnBlock.first_budget;
    preset['return_first_comparison'] = returnBlock.first_comparison;
    preset['return_second_comparison'] = returnBlock.second_comparison;
    preset['return_second_budget'] = returnBlock.second_budget;
    preset['return_budget_unit'] = returnBlock.budget_unit;
  }

  if (flexBudget != null || flexUnit) {
    preset['budget_flexibility'] = {
      budget: flexBudget != null ? formatBudgetAmount(flexBudget) : '',
      budget_unit: flexUnit != null ? String(flexUnit) : '',
    };
  }

  return preset;
}
