export function parseApiDate(value: string): Date | null {
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  const parsed = parseApiDate(value);
  if (!parsed) {
    return value;
  }

  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  return formatDate(value);
}

/** Used by API normalizers for itinerary display dates. */
export function formatItineraryDate(date?: string): string {
  return formatDate(date);
}

export function extractDate(value?: string): string {
  if (!value) {
    return '';
  }

  return value.split('T')[0] ?? value;
}

export function extractTime(value?: string): string {
  if (!value || !value.includes('T')) {
    return '';
  }

  const timePart = value.split('T')[1]?.slice(0, 5);
  return timePart ?? '';
}

export function formatTrainTime(value?: string | null): string | undefined {
  if (!value) {
    return undefined;
  }

  return value.slice(0, 5);
}
