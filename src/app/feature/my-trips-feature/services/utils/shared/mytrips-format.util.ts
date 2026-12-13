import type { MyTripServiceType } from '../../model/booking-details-ui.model';

export function capitalize(value: string): string {
  if (!value) {
    return value;
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function getStatusKey(status: string | null | undefined): string {
  return (status ?? '').toLowerCase();
}

export function capitalizeStatus(status: string | null | undefined): string {
  if (!status) {
    return '—';
  }

  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export function normalizeServiceType(value: string | null | undefined): MyTripServiceType {
  const normalized = (value ?? '').toLowerCase();

  if (normalized === 'hotel' || normalized === 'hotels') {
    return 'hotels';
  }

  if (normalized === 'cab' || normalized === 'cabs') {
    return 'cabs';
  }

  if (['flight', 'train', 'cruise'].includes(normalized)) {
    return normalized as MyTripServiceType;
  }

  if (
    normalized === 'holiday_packages' ||
    normalized === 'holiday_package' ||
    normalized === 'holidays' ||
    normalized === 'holiday'
  ) {
    return 'holiday_packages';
  }

  if (normalized === 'visa' || normalized === 'visas' || normalized === 'evisa') {
    return 'visa';
  }

  if (
    normalized === 'insurance' ||
    normalized === 'insurances' ||
    normalized === 'travel_insurance'
  ) {
    return 'insurance';
  }

  if (
    normalized === 'esim' ||
    normalized === 'esims' ||
    normalized === 'e_sim' ||
    normalized === 'e-sim'
  ) {
    return 'esim';
  }

  if (
    normalized === 'excursion' ||
    normalized === 'excursions' ||
    normalized === 'activity' ||
    normalized === 'activities'
  ) {
    return 'excursion';
  }

  return 'flight';
}

export function formatTripType(tripType: string | null | undefined): string {
  if (!tripType) {
    return '';
  }

  return capitalize(tripType.replace(/_/g, ' '));
}

export function computeDuration(startTime?: string, endTime?: string): string {
  if (!startTime || !endTime) {
    return '2 h 45 m';
  }

  return `${startTime} - ${endTime}`;
}

export function formatFlightDuration(
  minutes?: number,
  startTime?: string,
  endTime?: string,
): string {
  if (minutes != null && minutes > 0) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0 && mins > 0) {
      return `${hours} h ${mins} m`;
    }

    if (hours > 0) {
      return `${hours} h`;
    }

    return `${mins} m`;
  }

  return computeDuration(startTime, endTime);
}

export function formatPaymentMethod(value?: string | null): string {
  if (!value) {
    return '—';
  }

  return capitalize(value.replace(/_/g, ' '));
}

export function parseAmount(value: string | number | null | undefined): number {
  if (value == null || value === '') {
    return 0;
  }

  const parsed = typeof value === 'number' ? value : Number.parseFloat(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}
