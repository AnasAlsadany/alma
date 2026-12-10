import { Component, DestroyRef, HostListener, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { CashbackService } from '../../cashback.service';
import {
  CashbackAchievementDetail,
  CashbackAchievementLine,
  CashbackPayoutMethod,
  CashbackRedeemRequest,
} from '../../models/cashback.model';
import { cashbackErrorMessage } from '../../utils/cashback-error.util';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatMoneyWithCurrency,
  formatPercentage,
  toNumber,
} from '../../utils/cashback-format.util';

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
const ALLOWED_RECEIPT_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

interface LineRow {
  service: string;
  component: string;
  amount: string;
  included: boolean;
  rejectedRule: string;
}

interface TierRow {
  tierLevel: string;
  achievedAmount: string;
  percentage: string;
  cashbackAmount: string;
}

@Component({
  selector: 'app-cashback-corporate-details',
  imports: [
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    FormsModule,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './cashback-corporate-details.component.html',
  styleUrl: './cashback-corporate-details.component.css',
})
export class CashbackCorporateDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly cashbackService = inject(CashbackService);
  private readonly snackbar = inject(SnackbarService);

  readonly corporateListPath = '/alma/cashback/list/corporate';

  achievementId: string | null = null;
  loading = true;
  notFound = false;

  detail: CashbackAchievementDetail | null = null;
  lineRows: LineRow[] = [];
  tierRows: TierRow[] = [];

  // Redeem dialog
  showRedeemDialog = false;
  redeeming = false;
  payoutMethod: CashbackPayoutMethod | '' = '';
  bankTransactionId = '';
  receiptFile: File | null = null;
  receiptError = '';
  redeemError = '';

  get payoutOptions(): SelectOption[] {
    return [
      { value: 'wallet', label: this.translate.instant('WALLET') },
      { value: 'bank', label: this.translate.instant('BANK') },
    ];
  }

  get title(): string {
    return this.detail?.corporate_name || '-';
  }

  get statusLabel(): string {
    return this.detail?.status
      ? this.translate.instant(this.detail.status.toUpperCase())
      : '-';
  }

  get cashbackEarnedLabel(): string {
    return formatMoneyWithCurrency(this.detail?.cashback_earned ?? null);
  }

  get totalAchievedLabel(): string {
    return formatMoneyWithCurrency(this.detail?.total_achieved_amount ?? null);
  }

  get grandTotalLabel(): string {
    return formatMoneyWithCurrency(this.detail?.grand_total ?? null);
  }

  get achievedAtLabel(): string {
    return formatDateTime(this.detail?.achieved_at ?? null);
  }

  get issuedAtLabel(): string {
    return formatDateTime(this.detail?.issued_at ?? null);
  }

  get periodLabel(): string {
    if (!this.detail?.period_start || !this.detail?.period_end) {
      return '-';
    }
    return `${formatDate(this.detail.period_start)} - ${formatDate(this.detail.period_end)}`;
  }

  get payoutMethodLabel(): string {
    const method = this.detail?.payout_method;
    if (!method) {
      return '-';
    }
    return this.translate.instant(method.toUpperCase());
  }

  get isIssued(): boolean {
    return this.detail?.status === 'issued';
  }

  get canRedeem(): boolean {
    if (!this.detail || this.isIssued) {
      return false;
    }
    const earned = toNumber(this.detail.cashback_earned) ?? 0;
    return earned > 0;
  }

  get receiptUrl(): string | null {
    return this.detail?.bank_receipt_url ?? null;
  }

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.achievementId = params['id'] ?? null;
        if (this.achievementId) {
          this.loadAchievement(this.achievementId);
        } else {
          this.loading = false;
          this.notFound = true;
        }
      });
  }

  private loadAchievement(id: string): void {
    this.loading = true;
    this.cashbackService
      .getAchievement(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.detail = response.data;
          this.notFound = false;
          this.lineRows = (response.data?.lines ?? []).map((line) => this.toLineRow(line));
          this.tierRows = (response.data?.tiers ?? []).map((tier) => ({
            tierLevel: tier.tier_level || '-',
            achievedAmount: formatMoney(tier.achieved_amount),
            percentage: formatPercentage(tier.percentage),
            cashbackAmount: formatMoney(tier.cashback_amount),
          }));
          this.loading = false;
        },
        error: (error) => {
          this.detail = null;
          this.loading = false;
          this.notFound = true;
          this.snackbar.error(cashbackErrorMessage(error));
        },
      });
  }

  private toLineRow(line: CashbackAchievementLine): LineRow {
    return {
      service: line.service || '-',
      component: this.componentLabel(line.component),
      amount: formatMoney(line.amount),
      included: line.included,
      rejectedRule: line.rejected_rule || '-',
    };
  }

  private componentLabel(component: string): string {
    const key = component === 'fare' ? 'LINE_FARE' : component === 'tax' ? 'LINE_TAX' : '';
    if (key) {
      const translated = this.translate.instant(key);
      if (translated && translated !== key) {
        return translated;
      }
    }
    return component ? component.charAt(0).toUpperCase() + component.slice(1) : '-';
  }

  openRedeemDialog(): void {
    this.payoutMethod = '';
    this.bankTransactionId = '';
    this.receiptFile = null;
    this.receiptError = '';
    this.redeemError = '';
    this.showRedeemDialog = true;
  }

  closeRedeemDialog(): void {
    if (this.redeeming) {
      return;
    }
    this.showRedeemDialog = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showRedeemDialog) {
      this.closeRedeemDialog();
    }
  }

  onPayoutMethodChange(value: string | number | (string | number)[]): void {
    const selected = Array.isArray(value) ? value[0] : value;
    this.payoutMethod = (selected === 'bank' || selected === 'wallet' ? selected : '');
    this.redeemError = '';
  }

  onReceiptSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.receiptError = '';

    if (!file) {
      this.receiptFile = null;
      return;
    }

    if (!ALLOWED_RECEIPT_TYPES.includes(file.type)) {
      this.receiptError = this.translate.instant('CASHBACK_RECEIPT_INVALID_TYPE');
      this.receiptFile = null;
      input.value = '';
      return;
    }

    if (file.size > MAX_RECEIPT_BYTES) {
      this.receiptError = this.translate.instant('CASHBACK_RECEIPT_TOO_LARGE');
      this.receiptFile = null;
      input.value = '';
      return;
    }

    this.receiptFile = file;
  }

  get isBankPayout(): boolean {
    return this.payoutMethod === 'bank';
  }

  get canSubmitRedeem(): boolean {
    if (this.redeeming || !this.payoutMethod) {
      return false;
    }
    if (this.isBankPayout) {
      return (
        this.bankTransactionId.trim().length > 0 &&
        this.receiptFile !== null &&
        this.receiptError === ''
      );
    }
    return true;
  }

  submitRedeem(): void {
    if (!this.achievementId || !this.canSubmitRedeem) {
      return;
    }

    const request: CashbackRedeemRequest = {
      payout_method: this.payoutMethod as CashbackPayoutMethod,
    };

    if (this.isBankPayout) {
      request.bank_transaction_id = this.bankTransactionId.trim();
      request.receipt = this.receiptFile;
    }

    this.redeeming = true;
    this.redeemError = '';
    this.cashbackService
      .redeemAchievement(this.achievementId, request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.redeeming = false;
          if (response.success === false) {
            this.redeemError = response.message;
            return;
          }
          this.showRedeemDialog = false;
          this.snackbar.success(this.translate.instant('CASHBACK_ISSUED'));
          this.loadAchievement(this.achievementId as string);
        },
        error: (error) => {
          this.redeeming = false;
          this.redeemError = cashbackErrorMessage(error);
        },
      });
  }
}
