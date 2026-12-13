import { CashbackAchievementDetail, CashbackAchievementLine } from '../models/cashback.model';
import { CashbackAchievementLineVM, CashbackAchievementVM } from '../models/cashback-achievement.vm';
import { formatDate, formatMoneyWithCurrency } from '../utils/cashback-format.util';

const EMPTY_VALUE = '-';
const CASHBACK_AMOUNT_FRACTION_DIGITS = 0;

function displayText(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? EMPTY_VALUE : trimmed;
}

function capitalizeFirst(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? '';
  if (trimmed === '') {
    return EMPTY_VALUE;
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function joinRules(rules: string[] | null | undefined): string {
  if (!rules || rules.length === 0) {
    return EMPTY_VALUE;
  }

  const joined = rules
    .map((rule) => rule?.trim() ?? '')
    .filter((rule) => rule !== '')
    .join(', ');

  return joined === '' ? EMPTY_VALUE : joined;
}

function mapLine(
  line: CashbackAchievementLine,
  status: string,
): CashbackAchievementLineVM {
  return {
    service: capitalizeFirst(line.service),
    applicableRule: joinRules(line.applicable_rules),
    excludedRule: joinRules(line.exclusion_rules),
    status,
  };
}

export function toAchievementVM(
  detail: CashbackAchievementDetail,
): CashbackAchievementVM {
  const corporateName = displayText(detail.corporate_name);
  const status = capitalizeFirst(detail.status);
  const lines = detail.lines ?? [];

  return {
    pageTitle: corporateName,
    breadcrumbLabel: corporateName,
    corporateName,
    achievedDate: formatDate(detail.achieved_at),
    totalAchievedAmount: formatMoneyWithCurrency(
      detail.total_achieved_amount,
      CASHBACK_AMOUNT_FRACTION_DIGITS,
    ),
    tierLevel: displayText(detail.tier_level),
    cashbackEarned: formatMoneyWithCurrency(
      detail.cashback_earned,
      CASHBACK_AMOUNT_FRACTION_DIGITS,
    ),
    status,
    lines: lines.map((line) => mapLine(line, status)),
  };
}
