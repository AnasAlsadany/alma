import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { PaymentModalService } from '../../payment-option.component';

@Component({
  selector: 'app-payment-apple-pay',
  imports: [CommonModule, TranslateModule],
  standalone: true,
  templateUrl: './payment-apple-pay.component.html',
  styleUrl: './payment-apple-pay.component.css'
})
export class PaymentApplePayComponent {
  @Output() submit = new EventEmitter<any>();
  private paymentModalService = inject(PaymentModalService);

  onCancel(): void {
    this.paymentModalService.closeModal();
  }

  onApplePayClick(): void {
    // Handle Apple Pay integration here
    // This would typically trigger the Apple Pay payment sheet
    this.submit.emit({
      paymentMethod: 'apple_pay'
    });
  }

  onTopUp(): void {
    this.submit.emit({
      paymentMethod: 'apple_pay',
      action: 'top_up'
    });
  }
}
