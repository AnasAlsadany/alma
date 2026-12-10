/** Four-state concierge queue status — owns API mapping, i18n keys, and UI colors. */

export enum ConciergeQueueStatus {
  Open = 'open',
  WaitingTmc = 'waitingTmc',
  WaitingTraveller = 'waitingTraveller',
  Close = 'close',
}

export interface ConciergeQueueStatusColors {
  foreground: string;
  background: string;
  border: string;
}

export interface ConciergeQueueStatusApiInput {
  status?: string | null;
  displayStatus?: string | null;
  isOpen?: boolean | null;
}

export interface ConciergeQueueStatusItem {
  status?: string | null;
  display_status?: string | null;
  is_open?: boolean | null;
  isOpen?: boolean | null;
}

const LABEL_KEYS: Record<ConciergeQueueStatus, string> = {
  [ConciergeQueueStatus.Open]: 'home.cq.status_open',
  [ConciergeQueueStatus.WaitingTmc]: 'home.cq.status_waiting_tmc',
  [ConciergeQueueStatus.WaitingTraveller]: 'home.cq.status_waiting_traveller',
  [ConciergeQueueStatus.Close]: 'home.cq.status_close',
};

/** API `status` query values for the list filter. */
export const CONCIERGE_QUEUE_STATUS_FILTER_VALUES: Record<ConciergeQueueStatus, string> = {
  [ConciergeQueueStatus.Open]: 'open',
  [ConciergeQueueStatus.WaitingTmc]: 'waiting_tmc',
  [ConciergeQueueStatus.WaitingTraveller]: 'waiting_traveller',
  [ConciergeQueueStatus.Close]: 'close',
};

const FILTER_ORDER: ConciergeQueueStatus[] = [
  ConciergeQueueStatus.Open,
  ConciergeQueueStatus.WaitingTmc,
  ConciergeQueueStatus.WaitingTraveller,
  ConciergeQueueStatus.Close,
];

/** Localized options for the concierge list status filter. */
export function getConciergeQueueStatusFilterOptions(
  translate: (key: string) => string,
): { value: string; label: string }[] {
  return FILTER_ORDER.map((status) => ({
    value: CONCIERGE_QUEUE_STATUS_FILTER_VALUES[status],
    label: translate(LABEL_KEYS[status]),
  }));
}

/** Fixed alpha tints on brand colors; closed uses neutral gray for light/dark. */
const COLORS: Record<ConciergeQueueStatus, ConciergeQueueStatusColors> = {
  [ConciergeQueueStatus.Open]: {
    foreground: '#15803d',
    background: 'rgba(34, 197, 94, 0.14)',
    border: 'rgba(34, 197, 94, 0.35)',
  },
  [ConciergeQueueStatus.WaitingTmc]: {
    foreground: '#1d4ed8',
    background: 'rgba(59, 130, 246, 0.14)',
    border: 'rgba(59, 130, 246, 0.35)',
  },
  [ConciergeQueueStatus.WaitingTraveller]: {
    foreground: '#c2410c',
    background: 'rgba(249, 115, 22, 0.14)',
    border: 'rgba(249, 115, 22, 0.35)',
  },
  [ConciergeQueueStatus.Close]: {
    foreground: 'var(--secoundary-text, #6b7280)',
    background: 'rgba(107, 114, 128, 0.12)',
    border: 'rgba(107, 114, 128, 0.28)',
  },
};

function normalize(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function isClosedToken(value: string): boolean {
  return value === 'close' || value === 'closed';
}

/**
 * Map API fields to a queue status.
 * Rule: if `isOpen === false` or status/display_status is closed → always `close`.
 */
export function conciergeQueueStatusFromApi(
  input: ConciergeQueueStatusApiInput,
): ConciergeQueueStatus {
  const status = normalize(input.status);
  const displayStatus = normalize(input.displayStatus);

  if (input.isOpen === false || isClosedToken(status) || isClosedToken(displayStatus)) {
    return ConciergeQueueStatus.Close;
  }

  const token = displayStatus || status;
  if (token === 'waiting_tmc') {
    return ConciergeQueueStatus.WaitingTmc;
  }
  if (token === 'waiting_traveller' || token === 'waiting_traveler') {
    return ConciergeQueueStatus.WaitingTraveller;
  }

  // default / unknown when open
  return ConciergeQueueStatus.Open;
}

export function conciergeQueueStatusFromItem(
  item: ConciergeQueueStatusItem | null | undefined,
): ConciergeQueueStatus {
  if (!item) {
    return ConciergeQueueStatus.Open;
  }
  return conciergeQueueStatusFromApi({
    status: item.status,
    displayStatus: item.display_status,
    isOpen: item.is_open ?? item.isOpen,
  });
}

export function conciergeQueueStatusLabelKey(status: ConciergeQueueStatus): string {
  return LABEL_KEYS[status];
}

export function conciergeQueueStatusColors(
  status: ConciergeQueueStatus,
): ConciergeQueueStatusColors {
  return COLORS[status];
}

export function isConciergeQueueClosed(
  item: ConciergeQueueStatusItem | null | undefined,
): boolean {
  return conciergeQueueStatusFromItem(item) === ConciergeQueueStatus.Close;
}
