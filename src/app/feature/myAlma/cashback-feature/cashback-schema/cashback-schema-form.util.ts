import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';

import { SelectOption } from '../../../../shared/components/inputs/select-input/select-input.component';
import {
  CashbackOption,
  CashbackRule,
  CashbackRulePayload,
  CashbackScheme,
  CashbackSchemePayload,
} from '../models/cashback.model';
import { parseApiDate, toApiDate, toNumber } from '../utils/cashback-format.util';

export const APPLICABLE_AMOUNT_RULE_KEY = 'minimum_booking_amount';

export const EXCLUSION_AMOUNT_RULE_KEY = 'below_amount';

export const CASHBACK_PERIOD = 'yearly';

export const MAX_AMOUNT_DIGITS = 12;

export function atLeastOneSelected(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    return Array.isArray(value) && value.length > 0 ? null : { required: true };
  };
}

export function positiveAmount(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined || control.value === '') {
      return { amountRequired: true };
    }
    const value = Number(control.value);
    return Number.isFinite(value) && value > 0 ? null : { amountRequired: true };
  };
}

export function percentageInRange(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined || control.value === '') {
      return null;
    }
    const value = Number(control.value);
    return Number.isFinite(value) && value > 0 && value <= 100
      ? null
      : { percentageRange: true };
  };
}

export function maxDigitCount(maxDigits: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value === null || control.value === undefined || control.value === '') {
      return null;
    }

    return exceedsMaxDigits(control.value, maxDigits) ? { maxDigits: true } : null;
  };
}

function exceedsMaxDigits(value: unknown, maxDigits: number): boolean {
  const raw = String(value).trim();
  if (!raw) {
    return false;
  }

  if (/[eE]/.test(raw)) {
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) {
      return true;
    }

    const expanded = Math.abs(numeric).toLocaleString('en-US', {
      useGrouping: false,
      maximumFractionDigits: 20,
    });
    return expanded.replace(/\D/g, '').length > maxDigits;
  }

  return raw.replace(/\D/g, '').length > maxDigits;
}

export function maxGreaterThanMin(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const min = group.get('minimumAmount')?.value;
    const max = group.get('maximumAmount')?.value;
    if (min === null || min === '' || max === null || max === '') {
      return null;
    }
    return Number(max) > Number(min) ? null : { maxAmountLessThanMin: true };
  };
}

export function buildCashbackSchemaForm(fb: FormBuilder): FormGroup {
  const form = fb.group({
    tierLevel: ['', [Validators.required, Validators.maxLength(255)]],
    services: [[] as string[], [atLeastOneSelected()]],
    period: [CASHBACK_PERIOD, [Validators.required]],
    startDate: [null as Date | string | null, [Validators.required]],
    minimumAmount: [
      null as number | null,
      [Validators.required, Validators.min(0), maxDigitCount(MAX_AMOUNT_DIGITS)],
    ],
    maximumAmount: [
      null as number | null,
      [Validators.required, Validators.min(0), maxDigitCount(MAX_AMOUNT_DIGITS)],
    ],
    percentage: [
      null as number | null,
      [Validators.required, Validators.min(0), Validators.max(100), percentageInRange()],
    ],
    applicableRules: [[] as string[], [atLeastOneSelected()]],
    applicableAmount: [null as number | null],
    exclusionRules: [[] as string[]],
    exclusionAmount: [null as number | null],
  });

  form.addValidators(maxGreaterThanMin());
  return form;
}

export function syncRuleAmountControl(
  form: FormGroup,
  rulesControlName: string,
  amountControlName: string,
  amountRuleKey: string,
): void {
  const rulesControl = form.get(rulesControlName);
  const amountControl = form.get(amountControlName);
  if (!rulesControl || !amountControl) {
    return;
  }

  const selected: string[] = Array.isArray(rulesControl.value)
    ? rulesControl.value.map((value: unknown) => String(value))
    : [];
  const needsAmount = selected.includes(amountRuleKey);

  if (needsAmount) {
    amountControl.setValidators([positiveAmount()]);
  } else {
    amountControl.clearValidators();
    if (amountControl.value !== null && amountControl.value !== undefined) {
      amountControl.setValue(null, { emitEvent: false });
    }
  }

  amountControl.updateValueAndValidity({ emitEvent: false });
}

export function toSelectOptions(options: CashbackOption[] = []): SelectOption[] {
  return options.map((option) => ({ value: option.key, label: option.label }));
}

export function amountOfRule(
  rules: CashbackRule[] | undefined,
  key: string,
): number | null {
  const rule = (rules ?? []).find((item) => item.key === key);
  return rule ? toNumber(rule.amount) : null;
}

export function buildSchemePayload(form: FormGroup): CashbackSchemePayload {
  const value = form.getRawValue();

  const services: string[] = Array.isArray(value.services)
    ? value.services.map((service: unknown) => String(service))
    : [];
  const applicableKeys: string[] = Array.isArray(value.applicableRules)
    ? value.applicableRules.map((key: unknown) => String(key))
    : [];
  const exclusionKeys: string[] = Array.isArray(value.exclusionRules)
    ? value.exclusionRules.map((key: unknown) => String(key))
    : [];

  const toRule = (key: string, amount: unknown, amountKey: string): CashbackRulePayload =>
    key === amountKey ? { key, amount: Number(amount) } : { key };

  return {
    tier_level: String(value.tierLevel ?? '').trim(),
    period: CASHBACK_PERIOD,
    start_date: toApiDate(value.startDate),
    minimum_amount: Number(value.minimumAmount),
    maximum_amount: Number(value.maximumAmount),
    percentage: Number(value.percentage),
    services,
    applicable_rules: applicableKeys.map((key) =>
      toRule(key, value.applicableAmount, APPLICABLE_AMOUNT_RULE_KEY),
    ),
    exclusion_rules: exclusionKeys.map((key) =>
      toRule(key, value.exclusionAmount, EXCLUSION_AMOUNT_RULE_KEY),
    ),
  };
}

export function patchFormFromScheme(form: FormGroup, scheme: CashbackScheme): void {
  form.patchValue({
    tierLevel: scheme.tier_level ?? '',
    services: scheme.services ?? [],
    period: CASHBACK_PERIOD,
    startDate: parseApiDate(scheme.start_date),
    minimumAmount: toNumber(scheme.minimum_amount),
    maximumAmount: toNumber(scheme.maximum_amount),
    percentage: toNumber(scheme.percentage),
    applicableRules: (scheme.applicable_rules ?? []).map((rule) => rule.key),
    applicableAmount: amountOfRule(scheme.applicable_rules, APPLICABLE_AMOUNT_RULE_KEY),
    exclusionRules: (scheme.exclusion_rules ?? []).map((rule) => rule.key),
    exclusionAmount: amountOfRule(scheme.exclusion_rules, EXCLUSION_AMOUNT_RULE_KEY),
  });
}
