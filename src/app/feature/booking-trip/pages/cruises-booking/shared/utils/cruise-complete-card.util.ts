import type { BookingCardData } from '../../../../shared/business/booking-summary-card/booking-summary-card.component';
import type { CruiseCheckoutContext } from '../../services/models/cruise-checkout.models';

const DEFAULT_CRUISE_COMPLETE_CARD: BookingCardData = {
  name: '7 Nights Eastern Caribbean',
  location: 'Icon of the Seas',
  checkIn: 'Sat, 10 Oct 2026',
  checkOut: 'Sat, 17 Oct 2026',
  policy: 'Non-Refundable',
  policyStatus: 'In Policy',
  image: 'assets/FakeImage/ships.svg',
};

export interface CruiseCompleteCardLabels {
  inPolicy: string;
  outOfPolicy: string;
}

const NON_REFUNDABLE_LABEL = 'Non-Refundable';

export function mapCruiseCheckoutToCompleteCard(
  context: CruiseCheckoutContext | null,
  labels: CruiseCompleteCardLabels,
): BookingCardData {
  const summary = context?.trip_summary;
  if (!summary?.name) {
    return { ...DEFAULT_CRUISE_COMPLETE_CARD };
  }

  const location =
    summary.ship_name?.trim() ||
    summary.cruise_line?.trim() ||
    summary.departure_port?.trim() ||
    DEFAULT_CRUISE_COMPLETE_CARD.location;

  const inPolicy = resolveCruiseCheckoutInPolicy(context);

  return {
    name: summary.name,
    location,
    checkIn: summary.departure_date || DEFAULT_CRUISE_COMPLETE_CARD.checkIn,
    checkOut: summary.return_date || DEFAULT_CRUISE_COMPLETE_CARD.checkOut,
    policy: NON_REFUNDABLE_LABEL,
    // In / null → green row via shared card; false → empty (Out of Policy shown in cruise host only)
    policyStatus: inPolicy === false ? '' : labels.inPolicy,
    image: DEFAULT_CRUISE_COMPLETE_CARD.image,
  };
}

/** True when checkout is explicitly out of policy (`in_policy: false`). */
export function isCruiseCheckoutOutOfPolicy(context: CruiseCheckoutContext | null): boolean {
  return resolveCruiseCheckoutInPolicy(context) === false;
}

/** Checkout `in_policy` / `policy.is_in_policy`; null when unknown. */
export function resolveCruiseCheckoutInPolicy(
  context: CruiseCheckoutContext | null,
): boolean | null {
  if (!context) {
    return null;
  }
  if (context.in_policy === true || context.in_policy === false) {
    return context.in_policy;
  }
  if (context.policy) {
    return context.policy.is_in_policy;
  }
  return null;
}
