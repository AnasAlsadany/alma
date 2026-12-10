export function getFlightSearchTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function resolveFlightReturnMinDate(
  departure: string | null | undefined,
  today: Date,
): Date {
  if (!departure) {
    return today;
  }
  const d = new Date(departure);
  return isNaN(d.getTime()) ? today : d;
}

export function coerceFlightSearchDateString(value: unknown): string {
  if (!value) {
    return '';
  }
  return typeof value === 'string' ? value : value?.toString() || '';
}

export type FlightSearchDateFormatter = (dateStr: string) => string;

export function formatFlightSearchDateSubtext(
  value: unknown,
  formatDay: FlightSearchDateFormatter,
): string {
  const dateStr = coerceFlightSearchDateString(value);
  if (!dateStr) {
    return '';
  }
  return formatDay(dateStr);
}

export function formatFlightSearchDateLabel(
  value: unknown,
  formatShort: FlightSearchDateFormatter,
): string {
  const dateStr = coerceFlightSearchDateString(value);
  if (!dateStr) {
    return '';
  }
  return formatShort(dateStr);
}
