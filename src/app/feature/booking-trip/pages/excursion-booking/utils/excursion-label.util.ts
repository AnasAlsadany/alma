import { asRecord } from './excursion.util';

/**
 * Shared label extraction for nested API objects (categories, genres, etc.).
 * Equivalent to the former detail-mapper `toLabel` and search-card `toSearchLabel`.
 */
export function toLabel(value: unknown): string {
  if (value == null) {
    return '';
  }
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    const textValue = String(value).trim();
    return textValue === '[object Object]' ? '' : textValue;
  }
  if (Array.isArray(value)) {
    return value.map((item) => toLabel(item)).find(Boolean) ?? '';
  }
  if (typeof value === 'object') {
    const row = asRecord(value);
    const nested =
      row['name'] ??
      row['label'] ??
      row['title'] ??
      row['text'] ??
      row['display_name'] ??
      row['value'] ??
      row['en'] ??
      row['ar'];
    if (nested != null && nested !== value) {
      return toLabel(nested);
    }
  }
  return '';
}

/** Alias preserved for search-card call sites. */
export const toSearchLabel = toLabel;
