import type { CancellationPolicy } from '../services/models/hotel-details.models';

/** Default check-in hour (3 PM) when only date is provided. */
const DEFAULT_CHECK_IN_HOUR = 15;
const DEFAULT_CHECK_IN_MINUTE = 0;

/** Display row for the cancellation fee table. */
export interface CancellationTableRow {
  readonly date: string;
  readonly fee: string;
  readonly isNonRefundable: boolean;
}

/** Bullet rule for the policy list. */
export interface CancellationBulletRule {
  readonly text: string;
  readonly isPositive: boolean;
}

/**
 * Parses an ISO date string and returns a Date at the check-in time (default 3:00 PM).
 * @param iso - ISO date string (YYYY-MM-DD or full ISO)
 */
function parseCheckInDate(iso: string): Date {
  const date = new Date(iso);
  if (isNaN(date.getTime())) {
    return new Date();
  }
  if (!iso.includes('T')) {
    date.setHours(DEFAULT_CHECK_IN_HOUR, DEFAULT_CHECK_IN_MINUTE, 0, 0);
  }
  return date;
}

/**
 * Formats a date for cancellation policy display (e.g. "21 Jun, 2:59 PM").
 * @param date - Date to format
 * @param locale - Locale for formatting (default en-GB)
 */
export function formatCancellationDateTime(
  date: Date,
  locale = 'en-GB'
): string {
  const day = date.getDate();
  const month = date.toLocaleDateString(locale, { month: 'short' });
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  const minStr = minutes.toString().padStart(2, '0');
  return `${day} ${month}, ${hour12}:${minStr} ${ampm}`;
}

/**
 * Computes the cutoff date/time that is `hoursBefore` hours before check-in.
 * @param checkInIso - Check-in date (ISO string)
 * @param hoursBefore - Hours before check-in
 * @param subtractMinuteForBefore - If true, subtract 1 minute (for "Before X" display)
 */
export function getCutoffDateTime(
  checkInIso: string,
  hoursBefore: number,
  subtractMinuteForBefore = false
): Date {
  const checkIn = parseCheckInDate(checkInIso);
  const cutoff = new Date(checkIn.getTime() - hoursBefore * 60 * 60 * 1000);
  if (subtractMinuteForBefore) {
    cutoff.setMinutes(cutoff.getMinutes() - 1);
  }
  return cutoff;
}

/**
 * Builds the date label for a cancellation rule (e.g. "Before 21 Jun, 2:59 PM" or "After 21 Jun, 3:00 PM").
 */
export function formatCancellationDateLabel(
  checkInIso: string,
  hoursBefore: number,
  isBefore: boolean
): string {
  const cutoff = getCutoffDateTime(checkInIso, hoursBefore, isBefore);
  const formatted = formatCancellationDateTime(cutoff);
  return isBefore ? `Before ${formatted}` : `After ${formatted}`;
}

/**
 * Formats the fee text for a refund percentage.
 */
export function formatRefundFee(
  refundPercentage: number,
  ofBookingAmountKey: string,
  nonRefundableKey: string,
  fullRefundKey: string
): { text: string; isNonRefundable: boolean } {
  if (refundPercentage === 0) {
    return { text: nonRefundableKey, isNonRefundable: true };
  }
  if (refundPercentage === 100) {
    return { text: fullRefundKey, isNonRefundable: false };
  }
  return {
    text: `${refundPercentage}% ${ofBookingAmountKey}`,
    isNonRefundable: false,
  };
}

/**
 * Builds cancellation table rows from policy rules.
 * Merges cancellation_rules with no_show_penalty for the "After" row.
 */
export function buildCancellationTableRows(
  policy: CancellationPolicy,
  checkInIso: string,
  feeKeys: {
    ofBookingAmount: string;
    nonRefundable: string;
    fullRefund: string;
  }
): CancellationTableRow[] {
  const rows: CancellationTableRow[] = [];
  const rules = [...(policy.cancellationRules || [])].sort(
    (a, b) => b.hoursBefore - a.hoursBefore
  );

  for (const rule of rules) {
    const { text, isNonRefundable } = formatRefundFee(
      rule.refundPercentage,
      feeKeys.ofBookingAmount,
      feeKeys.nonRefundable,
      feeKeys.fullRefund
    );
    rows.push({
      date: formatCancellationDateLabel(checkInIso, rule.hoursBefore, true),
      fee: text,
      isNonRefundable,
    });
  }

  const noShow = policy.noShowPenalty;
  if (noShow && noShow.percentage > 0) {
    const checkInTime = getCutoffDateTime(checkInIso, 0, false);
    const formatted = formatCancellationDateTime(checkInTime);
    rows.push({
      date: `After ${formatted}`,
      fee: `${noShow.percentage}% ${feeKeys.ofBookingAmount}`,
      isNonRefundable: noShow.percentage === 100,
    });
  }

  return rows;
}

/**
 * Builds bullet rules for the policy list (Free cancellation till X, No refund after Y, etc.).
 */
export function buildCancellationBulletRules(
  policy: CancellationPolicy,
  checkInIso: string,
  translationKeys: {
    freeCancellationTill: (date: string) => string;
    noRefundAfter: (date: string) => string;
    cancellationsBeforeCheckin: string;
  }
): CancellationBulletRule[] {
  const rules: CancellationBulletRule[] = [];
  const cancellationRules = policy.cancellationRules || [];

  const fullRefundRule = cancellationRules.find((r) => r.refundPercentage === 100);
  if (fullRefundRule) {
    const date = formatCancellationDateTime(
      getCutoffDateTime(checkInIso, fullRefundRule.hoursBefore, true)
    );
    rules.push({
      text: translationKeys.freeCancellationTill(date),
      isPositive: true,
    });
  }

  const noShow = policy.noShowPenalty;
  if (noShow && noShow.percentage >= 100) {
    const date = formatCancellationDateTime(getCutoffDateTime(checkInIso, 0, false));
    rules.push({
      text: translationKeys.noRefundAfter(date),
      isPositive: false,
    });
  }

  rules.push({
    text: translationKeys.cancellationsBeforeCheckin,
    isPositive: true,
  });

  return rules;
}
