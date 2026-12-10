import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ToggleInputComponent, InputTextComponent, SelectInputComponent } from '../../../../../shared/components/inputs';

@Component({
  selector: 'app-budget-payment-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, ToggleInputComponent, InputTextComponent, SelectInputComponent],
  templateUrl: './budget-payment-section.component.html',
  styleUrl: './budget-payment-section.component.css'
})
export class BudgetPaymentSectionComponent {
  @Input() formGroup!: FormGroup;
  @Input() fields: BudgetPaymentField[] = [];
}

export interface BudgetPaymentField {
  key: string;
  label: string;
  description: string;
  type: 'simple' | 'complex' | 'flexibility';
  placeholder?: string;
  hasToggle?: boolean;
}
