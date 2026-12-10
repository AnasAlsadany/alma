import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ToggleInputComponent, SelectInputComponent, CheckboxInputComponent } from '../../../../../shared/components/inputs';

@Component({
  selector: 'app-approval-wallet-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, ToggleInputComponent, SelectInputComponent, CheckboxInputComponent],
  templateUrl: './approval-wallet-section.component.html',
  styleUrl: './approval-wallet-section.component.css'
})
export class ApprovalWalletSectionComponent {
  @Input() formGroup!: FormGroup;
  @Input() showBookingApproval: boolean = true;
  @Input() showWalletAllowed: boolean = true;
  @Input() showOutOfPolicyPayment: boolean = true;
}
