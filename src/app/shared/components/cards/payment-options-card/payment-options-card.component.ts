import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from '../../inputs/input-text/input-text.component';

interface Bank {
  key: string;
  name: string;
  abbreviation?: string;
  logo?: string;
}

@Component({
  selector: 'app-payment-options-card',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, InputTextComponent],
  templateUrl: './payment-options-card.component.html',
  styleUrl: './payment-options-card.component.css'
})
export class PaymentOptionsCardComponent {
  @Input() corporateWalletBalance: number = 0;
  @Input() currency: string = 'SAR';
  @Input() useCorporateWallet: boolean = false;
  @Input() selectedPaymentMethod: string = 'cards';
  @Input() titleKey: string = 'PAYMENT_OPTIONS';
  @Input() cardClass: string = 'section-card';
  @Input() headerClass: string = 'section-header';
  @Input() personal: boolean = false;

  @Input() formatCurrency?: (amount: number, currency: string) => string;

  @Output() corporateWalletChange = new EventEmitter<boolean>();
  @Output() paymentMethodChange = new EventEmitter<string>();
  @Output() cardPaymentSubmit = new EventEmitter<any>();
  @Output() netBankingSubmit = new EventEmitter<any>();
  @Output() applePaySubmit = new EventEmitter<any>();
  @Output() madaPaySubmit = new EventEmitter<any>();

  selectedCardType: string = 'personal';
  selectedBank: string = '';
  cardForm: FormGroup;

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
    this.cardForm = this.fb.group({
      proxyName: ['', [Validators.required, Validators.minLength(2)]],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{13,19}$/)]],
      expiryMonth: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{4}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]]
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
    this.corporateWalletChange.emit(checked);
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

