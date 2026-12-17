import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../shared/components/inputs/select-input/select-input.component';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { CashbackService } from '../cashback.service';
import { toAchievementVM } from '../mappers/cashback-achievement.mapper';
import {
  CashbackAchievementDetail,
  CashbackPayoutMethod,
  CashbackRedeemRequest,
} from '../models/cashback.model';
import { cashbackErrorMessage } from '../utils/cashback-error.util';

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
const ALLOWED_RECEIPT_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

@Component({
  selector: 'app-cashback-achievement-details',
  imports: [
    TranslateModule,
    RouterLink,
    FormsModule,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './cashback-achievement-details.component.html',
  styleUrl: './cashback-achievement-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CashbackAchievementDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly cashbackService = inject(CashbackService);
  private readonly snackbar = inject(SnackbarService);

  readonly corporateListPath = '/alma/cashback/list/corporate';

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly achievement = signal<CashbackAchievementDetail | null>(null);
  readonly achievementId = signal<number | null>(null);
  readonly viewModel = computed(() => {
    const detail = this.achievement();
    return detail ? toAchievementVM(detail) : null;
  });
  readonly isLoadBalanceDisabled = computed(
    () => (this.achievement()?.status ?? '').toLowerCase() === 'issued',
  );

  readonly showRedeemDialog = signal(false);
  readonly redeeming = signal(false);
  readonly payoutMethod = signal<CashbackPayoutMethod | ''>('');
  readonly bankTransactionId = signal('');
  readonly receiptFile = signal<File | null>(null);
  readonly receiptError = signal('');
  readonly redeemError = signal('');

  readonly isBankPayout = computed(() => this.payoutMethod() === 'bank');
  readonly canSubmitRedeem = computed(() => {
    if (this.redeeming() || !this.payoutMethod()) {
      return false;
    }

    if (this.isBankPayout()) {
      return (
        this.bankTransactionId().trim().length > 0 &&
        this.receiptFile() !== null &&
        this.receiptError() === ''
      );
    }

    return true;
  });

  get payoutOptions(): SelectOption[] {
    return [
      { value: 'wallet', label: this.translate.instant('WALLET') },
      { value: 'bank', label: this.translate.instant('BANK') },
    ];
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const rawId = params.get('id');
        const parsedId = Number(rawId);

        if (!rawId || !Number.isInteger(parsedId) || parsedId <= 0) {
          this.achievementId.set(null);
          this.loading.set(false);
          this.error.set('invalid');
          this.achievement.set(null);
          this.showRedeemDialog.set(false);
          return;
        }

        this.achievementId.set(parsedId);
        this.showRedeemDialog.set(false);
        this.loadAchievement(parsedId);
      });
  }

  onLoadBalance(): void {
    if (this.isLoadBalanceDisabled()) {
      return;
    }

    this.openRedeemDialog();
  }

  openRedeemDialog(): void {
    if (this.achievementId() === null || this.isLoadBalanceDisabled()) {
      return;
    }

    this.payoutMethod.set('');
    this.bankTransactionId.set('');
    this.receiptFile.set(null);
    this.receiptError.set('');
    this.redeemError.set('');
    this.showRedeemDialog.set(true);
  }

  closeRedeemDialog(): void {
    if (this.redeeming()) {
      return;
    }

    this.showRedeemDialog.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showRedeemDialog()) {
      this.closeRedeemDialog();
    }
  }

  onPayoutMethodChange(value: string | number | (string | number)[]): void {
    const selected = Array.isArray(value) ? value[0] : value;
    this.payoutMethod.set(selected === 'bank' || selected === 'wallet' ? selected : '');
    this.redeemError.set('');
  }

  onBankTransactionIdChange(value: string): void {
    this.bankTransactionId.set(value ?? '');
  }

  onReceiptSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.receiptError.set('');

    if (!file) {
      this.receiptFile.set(null);
      return;
    }

    if (!ALLOWED_RECEIPT_TYPES.includes(file.type)) {
      this.receiptError.set(this.translate.instant('CASHBACK_RECEIPT_INVALID_TYPE'));
      this.receiptFile.set(null);
      input.value = '';
      return;
    }

    if (file.size > MAX_RECEIPT_BYTES) {
      this.receiptError.set(this.translate.instant('CASHBACK_RECEIPT_TOO_LARGE'));
      this.receiptFile.set(null);
      input.value = '';
      return;
    }

    this.receiptFile.set(file);
  }

  submitRedeem(): void {
    const achievementId = this.achievementId();
    const payoutMethod = this.payoutMethod();

    if (achievementId === null || !this.canSubmitRedeem() || payoutMethod === '') {
      return;
    }

    const request: CashbackRedeemRequest = {
      payout_method: payoutMethod,
    };

    if (this.isBankPayout()) {
      request.bank_transaction_id = this.bankTransactionId().trim();
      request.receipt = this.receiptFile();
    }

    this.redeeming.set(true);
    this.redeemError.set('');

    this.cashbackService
      .redeemAchievement(achievementId, request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.redeeming.set(false);
          if (response.success === false) {
            this.redeemError.set(response.message);
            return;
          }

          this.showRedeemDialog.set(false);
          this.snackbar.success(this.translate.instant('CASHBACK_ISSUED'));
          this.loadAchievement(achievementId);
        },
        error: (httpError: unknown) => {
          this.redeeming.set(false);
          this.redeemError.set(cashbackErrorMessage(httpError));
        },
      });
  }

  private loadAchievement(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.achievement.set(null);

    this.cashbackService
      .getAchievementById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (detail) => {
          this.achievement.set(detail);
          this.loading.set(false);
          this.error.set(detail ? null : 'missing');
        },
        error: (httpError: unknown) => {
          this.achievement.set(null);
          this.loading.set(false);
          this.error.set(cashbackErrorMessage(httpError));
          this.snackbar.error(cashbackErrorMessage(httpError));
        },
      });
  }
}
