import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RadioInputComponent, RadioOption } from '../../../../shared/components/inputs/radio-input/radio-input.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';

@Component({
  selector: 'app-budgets-policies',
  imports: [CommonModule, TranslateModule, ReactiveFormsModule, RadioInputComponent, InputTextComponent],
  templateUrl: './budgets-policies.component.html',
  styleUrl: './budgets-policies.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class BudgetsPoliciesComponent {
  policiesForm: FormGroup;

  // Radio options for Yes/No
  yesNoOptions: RadioOption[] = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];

  constructor(private fb: FormBuilder) {
    this.policiesForm = this.fb.group({
      blockOverBudget: ['yes', [Validators.required]],
      notifyFinance: ['yes', [Validators.required]],
      bookingSpendLimit: ['10', [Validators.required, Validators.min(0)]],
      approvalOverride: ['yes', [Validators.required]]
    });
  }

  onSave(): void {
    if (this.policiesForm.valid) {
      // Handle save logic here
      // this.http.post('/api/budget-policies', this.policiesForm.value).subscribe(...)
    }
  }

  onAddNew(): void {
    // Handle add new policy logic here
  }
}
