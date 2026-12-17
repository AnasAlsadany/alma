
export type CashbackPayoutMethod = 'bank' | 'wallet';

export type CashbackStatus = 'pending' | 'issued';

export interface CashbackOption {
  key: string;
  label: string;
  requires_amount?: boolean;
}

export interface CashbackSchemeOptions {
  services: CashbackOption[];
  applicable_rules: CashbackOption[];
  exclusion_rules: CashbackOption[];
}

export interface CashbackRule {
  key: string;
  amount: string | null;
}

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
  component: string;
  amount: string;
  included: boolean;
  rejected_rule: string | null;
  applicable_rules: string[];
  exclusion_rules: string[];
}

export interface CashbackAchievementTier {
  tier_level: string;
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
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface CashbackRedeemRequest {
  payout_method: CashbackPayoutMethod;
  bank_transaction_id?: string;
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

export interface CashbackApiMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
}

export interface CashbackApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: CashbackApiMeta;
}
