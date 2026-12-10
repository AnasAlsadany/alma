import type { MetadataOption } from '../models/policy-metadata';

function isPercentUnitToken(value: string, label: string): boolean {
  const valueLower = value.toLowerCase();
  const labelLower = label.toLowerCase();
  return (
    valueLower === '%' ||
    valueLower === 'percentage' ||
    valueLower === 'percent' ||
    valueLower.includes('percent') ||
    labelLower.includes('%') ||
    labelLower.includes('percent')
  );
}

function isSarUnitToken(value: string, label: string): boolean {
  const valueLower = value.toLowerCase();
  const labelLower = label.toLowerCase();
  return (
    valueLower === 'sar' ||
    valueLower.includes('sar') ||
    valueLower.includes('fixed') ||
    labelLower === 'sar' ||
    labelLower.includes('fixed')
  );
}

export function getBudgetUnitDisplayLabel(
  value: string | number,
  label?: string,
): string {
  const valueStr = String(value ?? '').trim();
  const labelStr = String(label ?? '').trim();

  if (isPercentUnitToken(valueStr, labelStr)) {
    return '%';
  }

  if (isSarUnitToken(valueStr, labelStr)) {
    return 'SAR';
  }

  return valueStr || labelStr;
}

export function resolveBudgetUnitApiValue(
  unit: string | null | undefined,
  metadataUnits: MetadataOption[] = [],
): string {
  const raw = String(unit ?? '').trim();
  if (!raw) {
    return '';
  }

  const exact = metadataUnits.find((option) => String(option.value) === raw);
  if (exact) {
    return String(exact.value);
  }

  const isPercent = isPercentUnitToken(raw, raw);
  const isSar = isSarUnitToken(raw, raw);

  for (const option of metadataUnits) {
    const value = String(option.value);
    const label = String(option.label);

    if (isPercent && isPercentUnitToken(value, label)) {
      return value;
    }

    if (isSar && isSarUnitToken(value, label)) {
      return value;
    }
  }

  return raw;
}

export function readBudgetFlexibilityFromPreset(
  data: Record<string, unknown>,
  metadataUnits: MetadataOption[] = [],
): { budget: string; unit: string } {
  const nested = data['budget_flexibility'];
  const nestedRecord =
    nested && typeof nested === 'object' ? (nested as Record<string, unknown>) : null;

  const budget =
    data['budget_flexibility_budget'] ??
    nestedRecord?.['budget'] ??
    '';

  const unitRaw =
    data['budget_flexibility_budget_unit'] ??
    data['budget_flexibility_unit'] ??
    nestedRecord?.['budget_unit'] ??
    '';

  const unit = resolveBudgetUnitApiValue(
    unitRaw != null ? String(unitRaw) : '',
    metadataUnits,
  );

  return {
    budget: budget != null ? String(budget) : '',
    unit,
  };
}
