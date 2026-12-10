export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function parseWidgetDate(value: string | Date | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const dmy = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmy) {
    return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function buildDiningTimeOptions(): Array<{ value: string; label: string }> {
  const options: Array<{ value: string; label: string }> = [];
  for (let hour = 11; hour <= 23; hour++) {
    for (const minute of [0, 30]) {
      if (hour === 23 && minute === 30) {
        continue;
      }
      const value = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      options.push({ value, label: value });
    }
  }
  return options;
}

export function pageNumbers(totalPages: number): number[] {
  return Array.from({ length: totalPages }, (_, i) => i + 1);
}

export function extraImageCount(images: string[]): number {
  return images.length > 4 ? images.length - 4 : 0;
}

export function scrollToSectionId(
  sectionId: string,
  event?: Event,
  onScrolled?: (sectionId: string) => void,
): void {
  if (event) {
    event.preventDefault();
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onScrolled?.(sectionId);
  }
}

export function toExcursionCardData(data: {
  name: string;
  location: string;
  date: string;
  time: string;
  policy: string;
  policyStatus: string;
  isRefundable?: boolean;
  isInPolicy?: boolean;
  image: string;
}) {
  return {
    name: data.name,
    location: data.location,
    checkIn: data.date,
    checkOut: data.time,
    policy: data.policy,
    policyStatus: data.policyStatus,
    isRefundable: data.isRefundable,
    isInPolicy: data.isInPolicy,
    image: data.image,
  };
}
