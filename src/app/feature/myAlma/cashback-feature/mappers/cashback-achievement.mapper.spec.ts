import { CashbackAchievementDetail } from '../models/cashback.model';
import { toAchievementVM } from './cashback-achievement.mapper';

function createDetail(
  overrides: Partial<CashbackAchievementDetail> = {},
): CashbackAchievementDetail {
  return {
    id: 12,
    corporate_name: 'aurex consulting',
    achieved_at: '2025-05-14 10:30:00',
    total_achieved_amount: '150000.00',
    tier_level: 'Level 1',
    cashback_earned: '50000.40',
    status: 'issued',
    payout_method: null,
    bank_transaction_id: null,
    bank_receipt_path: null,
    bank_receipt_url: null,
    wallet_transaction_id: null,
    issued_at: null,
    period_start: '2025-01-01',
    period_end: '2025-12-31',
    lines: [
      {
        service: 'flight',
        component: 'fare',
        amount: '1000.00',
        included: true,
        rejected_rule: null,
        applicable_rules: ['Must be company-paid', 'Only round-trip bookings are valid'],
        exclusion_rules: ['Bookings below SAR 100'],
      },
    ],
    tiers: [],
    grand_total: '50000.40',
    ...overrides,
  };
}

describe('toAchievementVM', () => {
  it('maps header, dates, and zero-decimal currency values', () => {
    const vm = toAchievementVM(createDetail());

    expect(vm.pageTitle).toBe('aurex consulting');
    expect(vm.breadcrumbLabel).toBe('aurex consulting');
    expect(vm.corporateName).toBe('aurex consulting');
    expect(vm.achievedDate).toBe('14/05/2025');
    expect(vm.totalAchievedAmount).toBe('SAR 150,000');
    expect(vm.tierLevel).toBe('Level 1');
    expect(vm.cashbackEarned).toBe('SAR 50,000');
    expect(vm.status).toBe('Issued');
  });

  it('maps one breakdown row per line and capitalizes service and status', () => {
    const vm = toAchievementVM(createDetail());

    expect(vm.lines.length).toBe(1);
    expect(vm.lines[0]).toEqual({
      service: 'Flight',
      applicableRule: 'Must be company-paid, Only round-trip bookings are valid',
      excludedRule: 'Bookings below SAR 100',
      status: 'Issued',
    });
  });

  it('returns dashes for null names, dates, and empty rule arrays', () => {
    const vm = toAchievementVM(
      createDetail({
        corporate_name: null,
        achieved_at: null,
        tier_level: null,
        total_achieved_amount: '',
        cashback_earned: '',
        status: 'pending',
        lines: [
          {
            service: '',
            component: 'tax',
            amount: '0.00',
            included: false,
            rejected_rule: null,
            applicable_rules: [],
            exclusion_rules: [],
          },
        ],
      }),
    );

    expect(vm.pageTitle).toBe('-');
    expect(vm.achievedDate).toBe('-');
    expect(vm.tierLevel).toBe('-');
    expect(vm.totalAchievedAmount).toBe('-');
    expect(vm.cashbackEarned).toBe('-');
    expect(vm.status).toBe('Pending');
    expect(vm.lines[0]).toEqual({
      service: '-',
      applicableRule: '-',
      excludedRule: '-',
      status: 'Pending',
    });
  });
});
