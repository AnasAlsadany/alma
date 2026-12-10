import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BasePolicyComponent } from '../base-policy.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { BookingFareSectionComponent } from '../../shared/sections/booking-fare-section/booking-fare-section.component';
import { BookingRulesSectionComponent } from '../../shared/sections/booking-rules-section/booking-rules-section.component';
import { BudgetPaymentSectionComponent } from '../../shared/sections/budget-payment-section/budget-payment-section.component';
import { ApprovalWalletSectionComponent } from '../../shared/sections/approval-wallet-section/approval-wallet-section.component';

@Component({
  selector: 'app-train-policy',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, CustomBtnComponent, BookingFareSectionComponent, BookingRulesSectionComponent, BudgetPaymentSectionComponent, ApprovalWalletSectionComponent],
  templateUrl: './train-policy.component.html',
  styleUrl: './train-policy.component.css'
})
export class TrainPolicyComponent extends BasePolicyComponent {
  constructor(fb: FormBuilder) { super(fb); }
  createForm(): FormGroup {
    return this.fb.group({
      bookingFareEnabled: [true],
      bookingRulesEnabled: [true],
      advanceBookingDaysEnabled: [true],
      advanceBookingDays: [''],
      budgetAndPaymentEnabled: [true],
      returnEnabled: [true],
      onewayEnabled: [true],
      budgetFlexibility: ['0'],
      budgetFlexibilityType: ['SAR'],
      bookingApprovalEnabled: [true],
      inPolicyApproval: ['none'],
      outOfPolicyApproval: ['allow'],
      walletAllowed: ['all'],
      staffPays: [true],
      corporatePays: [false],
      refundabilityEnabled: [true],
      refundabilityDays: ['']
    });
  }
}
