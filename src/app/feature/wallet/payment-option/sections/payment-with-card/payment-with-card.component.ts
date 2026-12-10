import { Component, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from '../../../../../shared/components/inputs';
import { PaymentModalService } from '../../payment-option.component';

@Component({
  selector: 'app-payment-with-card',
  imports: [CommonModule, ReactiveFormsModule, FormsModule, TranslateModule, InputTextComponent],
  templateUrl: './payment-with-card.component.html',
  styleUrl: './payment-with-card.component.css'
})
export class PaymentWithCardComponent implements OnInit {
  @Output() submit = new EventEmitter<any>();
  private paymentModalService = inject(PaymentModalService);

  selectedCardType: string = 'personal';
  cardForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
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

  onCancel(): void {
    this.paymentModalService.closeModal();
  }

  onSubmit(): void {
    if (this.cardForm.valid) {
      const paymentData = {
        cardType: this.selectedCardType,
        ...this.cardForm.value
      };
      this.submit.emit(paymentData);
    } else {
      // Mark all fields as touched to show errors
      Object.keys(this.cardForm.controls).forEach(key => {
        this.cardForm.get(key)?.markAsTouched();
      });
    }
  }
}
