/**
 * Types for the cashback API (`/api/cashback`).
 * Money values are decimal strings with two places ("44000.00").
 * `achieved_at` / `issued_at` are `Y-m-d H:i:s`; period dates and `start_date` are `Y-m-d`.
 */

export type CashbackPayoutMethod = 'bank' | 'wallet';

export type CashbackStatus = 'pending' | 'issued';

/** One entry of the options catalog (service or rule). */
export interface CashbackOption {
  key: string;
  label: string;
  /** Only true for `minimum_booking_amount` and `below_amount`. */
  requires_amount?: boolean;
}

export interface CashbackSchemeOptions {
  services: CashbackOption[];
  applicable_rules: CashbackOption[];
  exclusion_rules: CashbackOption[];
}

/** A rule as stored on a scheme. */
export interface CashbackRule {
  key: string;
  amount: string | null;
}

/** A rule as sent on create/update. `amount` must be omitted for rules that take none. */
export interface CashbackRulePayload {
  key: string;
  amount?: number;
}

export interface CashbackScheme {
  id: number;
  tier_level: string;
  services: string[];
  minimum_amount: string;
  maximum_amount: string;
  percentage: string;
  period: string;
  start_date: string;
  applicable_rules?: CashbackRule[];
  exclusion_rules?: CashbackRule[];
}

export interface CashbackSchemePayload {
  tier_level: string;
  period: string;
  start_date: string;
  minimum_amount: number;
  maximum_amount: number;
  percentage: number;
  services: string[];
  applicable_rules: CashbackRulePayload[];
  exclusion_rules: CashbackRulePayload[];
}

/** One row of the achievements list: one corporate per scheme year. */
export interface CashbackAchievement {
  id: number;
  corporate_name: string | null;
  achieved_at: string | null;
  total_achieved_amount: string;
  tier_level: string | null;
  cashback_earned: string;
  status: CashbackStatus;
}

export interface CashbackAchievementLine {
  service: string;
  /** `fare` or `tax`. */
  component: string;
  amount: string;
  included: boolean;
  rejected_rule: string | null;
  applicable_rules: string[];
  exclusion_rules: string[];
}

export interface CashbackAchievementTier {
  tier_level: string;
  /** The slice paid by this tier, not the running total. */
  achieved_amount: string;
  percentage: string;
  cashback_amount: string;
}

export interface CashbackAchievementDetail extends CashbackAchievement {
  payout_method: CashbackPayoutMethod | null;
  bank_transaction_id: string | null;
  bank_receipt_path: string | null;
  bank_receipt_url: string | null;
  wallet_transaction_id: number | null;
  issued_at: string | null;
  period_start: string;
  period_end: string;
  lines: CashbackAchievementLine[];
  tiers: CashbackAchievementTier[];
  grand_total: string;
}

export interface CashbackAchievementFilters {
  tier?: string;
  status?: string;
  /** Y-m-d */
  date_from?: string;
  /** Y-m-d */
  date_to?: string;
  search?: string;
}

export interface CashbackRedeemRequest {
  payout_method: CashbackPayoutMethod;
  /** Required for bank payouts. */
  bank_transaction_id?: string;
  /** Required for bank payouts: jpg, jpeg, png or webp, max 5 MB. */
  receipt?: File | null;
}

export interface CashbackRedeemResult {
  id: number;
  status: CashbackStatus;
  payout_method: CashbackPayoutMethod;
  cashback_earned: string;
  bank_transaction_id: string | null;
  bank_receipt_path: string | null;
  bank_receipt_url: string | null;
  wallet_transaction_id: number | null;
  issued_at: string;
}

export interface CashbackApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
