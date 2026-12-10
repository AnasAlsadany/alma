import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormGroup } from '@angular/forms';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';

export type ExpenseModalType = 'accept' | 'reject' | 'edit';

@Component({
  selector: 'app-expense-card',
  standalone: true,
  imports: [CommonModule, TranslateModule, CustomBtnComponent],
  templateUrl: './expense-card.component.html',
  styleUrl: './expense-card.component.css'
})
export class ExpenseCardComponent {
  @Input() isVisible: boolean = false;
  @Input() modalType: ExpenseModalType = 'accept';
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() formGroup!: FormGroup;
  @Input() paymentMethodOptions: Array<{ label: string; value: string }> = [];
  @Input() showCancel: boolean = true;
  @Input() cancelText: string = 'CANCEL';
  @Input() showSubmit: boolean = true;
  @Input() submitText: string = 'SUBMIT';

  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<void>();

  get isFormValid(): boolean {
    return this.formGroup?.valid || false;
  }

  onBackdropClick(): void {
    this.close.emit();
  }

  onClose(): void {
    this.close.emit();
  }

  onSubmit(): void {
    if (this.isFormValid) {
      this.submit.emit();
    }
  }
}

