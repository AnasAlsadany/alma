import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  computed,
  signal,
  OnChanges,
  OnInit,
  SimpleChanges,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, AbstractControl } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from '../../inputs/input-text/input-text.component';
import { CheckboxInputComponent } from '../../inputs/checkbox-input/checkbox-input.component';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import { WalletService } from 'src/app/feature/wallet/services/wallet.service';

interface Bank {
  key: string;
  name: string;
  abbreviation?: string;
  logo?: string;
}

interface WalletApiData {
  balance: string;
  currency: string;
}

interface WalletApiResponse {
  success: boolean;
  data: WalletApiData;
}

@Component({
  selector: 'app-payment-options-card',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, CheckboxInputComponent],
  templateUrl: './payment-options-card.component.html',
  styleUrl: './payment-options-card.component.css'
})
export class PaymentOptionsCardComponent implements OnInit, OnChanges {
  @Input() corporateWalletBalance: number = 0;
  @Input() currency: string = 'SAR';
  @Input() useCorporateWallet: boolean = false;
  /** Amazon Pay option — shown only for Personal bookings; sends `payment_method: 'amazon'`. */
  @Input() useAmazonPay: boolean = false;
  @Input() selectedPaymentMethod: string = 'cards';
  @Input() titleKey: string = 'PAYMENT_OPTIONS';
  @Input() cardClass: string = 'section-card';
  @Input() headerClass: string = 'section-header';
  @Input() personal: boolean = false;

  /**
   * When true, always render Payment Options regardless of booking type.
   * Use outside booking-trip flows (e.g. complete-bookings, all-booking review).
   */
  @Input() forceShow = false;

  /** @deprecated Use `forceShow` instead. Kept for backward compatibility. */
  @Input() showPaymentMethodsOnlyForPersonal?: boolean;

  @Input() formatCurrency?: (amount: number, currency: string) => string;

  private readonly visibility = inject(BookingTripVisibilityService);
  private readonly walletService = inject(WalletService);
  private readonly destroyRef = inject(DestroyRef);

  /** Whether the entire Payment Options card should render. */
  readonly isVisible = computed(() => {
    if (this.forceShow || this.showPaymentMethodsOnlyForPersonal === false) {
      return true;
    }
    return this.visibility.canShowPaymentOptions();
  });

  /** Amazon Pay checkbox is offered only for Personal bookings. */
  readonly isPersonalBooking = this.visibility.isPersonalBooking;

  @Output() corporateWalletChange = new EventEmitter<boolean>();
  @Output() amazonPayChange = new EventEmitter<boolean>();
  @Output() paymentMethodChange = new EventEmitter<string>();
  @Output() cardPaymentSubmit = new EventEmitter<any>();
  @Output() netBankingSubmit = new EventEmitter<any>();
  @Output() applePaySubmit = new EventEmitter<any>();
  @Output() madaPaySubmit = new EventEmitter<any>();

  selectedCardType: string = 'personal';
  selectedBank: string = '';
  cardForm: FormGroup;
  private readonly useCorporateWalletSignal = signal(false);
  private readonly useAmazonPaySignal = signal(false);

  /** Balance fetched from /api/wallet — displayed instead of the corporateWalletBalance input. */
  readonly walletBalance = signal<string>('0.00');
  /** Currency fetched from /api/wallet. Falls back to the currency @Input if the API hasn't responded yet. */
  readonly walletCurrency = signal<string>(this.currency);

  popularBanks: Bank[] = [
    {
      key: 'snb',
      name: 'Saudi National Bank',
      abbreviation: 'SNB'
    },
    {
      key: 'alrajhi',
      name: 'Al Rajhi Bank'
    },
    {
      key: 'riyad',
      name: 'Riyad Bank'
    },
    {
      key: 'bankaljazira',
      name: 'Bank Aljazira'
    },
    {
      key: 'alinma',
      name: 'Alinma Bank'
    },
    {
      key: 'bsf',
      name: 'Banque Saudi Fransi',
      abbreviation: 'BSF'
    },
    {
      key: 'sab',
      name: 'Saudi Awwal Bank',
      abbreviation: 'SAB'
    }
  ];

  constructor(private fb: FormBuilder) {
    // Card payment was removed — only Corporate Wallet / Amazon Pay remain, so no card validators.
    this.cardForm = this.fb.group({
      proxyName: [''],
      cardNumber: [''],
      expiryMonth: [''],
      cvv: ['']
    });

    // Initialize signal with current value
    this.useCorporateWalletSignal.set(this.useCorporateWallet);
  }

  ngOnInit(): void {
    this.loadWalletBalance();
    // Default Personal bookings to Amazon Pay unless another option was preset.
    if (this.isPersonalBooking() && !this.useCorporateWallet && !this.useAmazonPay) {
      this.useAmazonPay = true;
      this.useAmazonPaySignal.set(true);
      this.amazonPayChange.emit(true);
    }
  }

  private loadWalletBalance(): void {
    this.walletService
      .getUserWallet()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: WalletApiResponse) => {
          if (response?.success && response.data) {
            this.walletBalance.set(response.data.balance);
            this.walletCurrency.set(response.data.currency);
          }
        },
        error: () => {
          // Silently fall back to the corporateWalletBalance @Input
        },
      });
  }

  get proxyName(): AbstractControl | null {
    return this.cardForm.get('proxyName');
  }

  get cardNumber(): AbstractControl | null {
    return this.cardForm.get('cardNumber');
  }

  get expiryMonth(): AbstractControl | null {
    return this.cardForm.get('expiryMonth');
  }

  get cvv(): AbstractControl | null {
    return this.cardForm.get('cvv');
  }

  getProxyNameError(): string {
    const control = this.proxyName;
    if (control?.hasError('required') && control?.touched) {
      return 'PROXY_NAME_REQUIRED';
    }
    if (control?.hasError('minlength') && control?.touched) {
      return 'PROXY_NAME_MIN_LENGTH';
    }
    return '';
  }

  getCardNumberError(): string {
    const control = this.cardNumber;
    if (control?.hasError('required') && control?.touched) {
      return 'CARD_NUMBER_REQUIRED';
    }
    if (control?.hasError('pattern') && control?.touched) {
      return 'CARD_NUMBER_INVALID';
    }
    return '';
  }

  getExpiryMonthError(): string {
    const control = this.expiryMonth;
    if (control?.hasError('required') && control?.touched) {
      return 'EXPIRY_MONTH_REQUIRED';
    }
    if (control?.hasError('pattern') && control?.touched) {
      return 'EXPIRY_MONTH_INVALID';
    }
    return '';
  }

  getCvvError(): string {
    const control = this.cvv;
    if (control?.hasError('required') && control?.touched) {
      return 'CVV_REQUIRED';
    }
    if (control?.hasError('pattern') && control?.touched) {
      return 'CVV_INVALID';
    }
    return '';
  }

  shouldShowError(control: AbstractControl | null): boolean {
    return !!(control?.invalid && control?.touched);
  }

  onCorporateWalletToggle(checked: boolean): void {
    this.useCorporateWallet = checked;
    this.useCorporateWalletSignal.set(checked);
    if (checked && this.useAmazonPay) {
      this.useAmazonPay = false;
      this.useAmazonPaySignal.set(false);
      this.amazonPayChange.emit(false);
    }
    this.corporateWalletChange.emit(checked);
  }

  onAmazonPayToggle(checked: boolean): void {
    this.useAmazonPay = checked;
    this.useAmazonPaySignal.set(checked);
    if (checked && this.useCorporateWallet) {
      this.useCorporateWallet = false;
      this.useCorporateWalletSignal.set(false);
      this.corporateWalletChange.emit(false);
    }
    this.amazonPayChange.emit(checked);
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Update signal when input changes from parent
    if (changes['useCorporateWallet'] && !changes['useCorporateWallet'].firstChange) {
      const newValue = changes['useCorporateWallet'].currentValue;
      if (newValue !== this.useCorporateWalletSignal()) {
        this.useCorporateWalletSignal.set(newValue);
      }
    }
    if (changes['useAmazonPay'] && !changes['useAmazonPay'].firstChange) {
      const newValue = changes['useAmazonPay'].currentValue;
      if (newValue !== this.useAmazonPaySignal()) {
        this.useAmazonPaySignal.set(newValue);
      }
    }
  }

  onPaymentMethodSelect(method: string): void {
    this.selectedPaymentMethod = method;
    this.paymentMethodChange.emit(method);
  }

  onCardTypeSelect(cardType: string): void {
    this.selectedCardType = cardType;
  }

  getFormattedCurrency(amount: number, currency: string): string {
    if (this.formatCurrency) {
      return this.formatCurrency(amount, currency);
    }
    return `${currency} ${amount.toLocaleString()}`;
  }

  onSubmitCardForm(): void {
    if (this.cardForm.valid) {
      const paymentData = {
        cardType: this.selectedCardType,
        ...this.cardForm.value
      };
      this.cardPaymentSubmit.emit(paymentData);
    } else {
      Object.keys(this.cardForm.controls).forEach(key => {
        this.cardForm.get(key)?.markAsTouched();
      });
    }
  }

  onNetBankingSubmit(): void {
    if (this.selectedBank) {
      this.netBankingSubmit.emit({
        bank: this.selectedBank,
        bankName: this.popularBanks.find(b => b.key === this.selectedBank)?.name
      });
    }
  }

  onApplePayClick(): void {
    this.applePaySubmit.emit({
      paymentMethod: 'apple_pay'
    });
  }

  onMadaPayClick(): void {
    this.madaPaySubmit.emit({
      paymentMethod: 'mada_pay'
    });
  }
}

