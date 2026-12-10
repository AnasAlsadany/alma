import type { MetadataNumberOption, MetadataOption } from '../models/policy-metadata';

export interface SelectOption {
  value: string | number;
  label: string;
}

export function metadataToSelectOptions(items: MetadataOption[] | undefined): SelectOption[] {
  return items?.map((item) => ({ value: item.value, label: item.label })) ?? [];
}

export function metadataNumberToSelectOptions(items: MetadataNumberOption[] | undefined): SelectOption[] {
  return items?.map((item) => ({ value: item.value, label: item.label })) ?? [];
}

export function numbersToSelectOptions(items: number[] | undefined): SelectOption[] {
  return items?.map((value) => ({ value: String(value), label: String(value) })) ?? [];
}

export function stringsToSelectOptions(items: string[] | undefined): SelectOption[] {
  return items?.map((value) => ({ value, label: value })) ?? [];
}
