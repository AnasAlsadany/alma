import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BasePolicyComponent } from '../base-policy.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { BookingFareSectionComponent } from '../../shared/sections/booking-fare-section/booking-fare-section.component';
import { BookingRulesSectionComponent } from '../../shared/sections/booking-rules-section/booking-rules-section.component';
import { BudgetPaymentSectionComponent } from '../../shared/sections/budget-payment-section/budget-payment-section.component';
import { ApprovalWalletSectionComponent } from '../../shared/sections/approval-wallet-section/approval-wallet-section.component';
@Component({
  selector: 'app-hotel-policy',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    BookingFareSectionComponent,
    BookingRulesSectionComponent,
    BudgetPaymentSectionComponent,
    ApprovalWalletSectionComponent
  ],
  templateUrl: './hotel-policy.component.html',
  styleUrl: './hotel-policy.component.css'
})
export class HotelPolicyComponent extends BasePolicyComponent {
  constructor(fb: FormBuilder) {
    super(fb);
  }

  createForm(): FormGroup {
    return this.fb.group({
      // Booking Fare
      bookingFareEnabled: [true],
      mealPlan: [''],
      mealPlanEnabled: [true],
      hotelStarRating: [1],

      // Booking Rules
      bookingRulesEnabled: [true],
      advanceBookingDaysEnabled: [true],
      advanceBookingDays: [''],

      // Budget and Payment
      budgetAndPaymentEnabled: [true],
      globalBudget: ['0'],
      budgetFlexibility: ['0'],
      budgetFlexibilityType: ['SAR'],

      // Approval and Wallet
      bookingApprovalEnabled: [true],
      inPolicyApproval: ['none'],
      outOfPolicyApproval: ['allow'],
      walletAllowed: ['all'],
      staffPays: [true],
      corporatePays: [false]
    });
  }


  bookingFareFields = [
    {
      key: 'mealPlan',
      label: 'MEAL_PLAN',
      description: 'DEFAULT_MEAL_PLAN_ALLOWED',
      placeholder: 'SELECT_MEAL',
      options: [
        { label: 'BREAKFAST', value: 'breakfast' },
        { label: 'HALF_BOARD', value: 'half' },
        { label: 'FULL_BOARD', value: 'full' }
      ],
      hasToggle: true
    }
  ];

  bookingRulesFields = [
    {
      key: 'advanceBookingDays',
      label: 'ADVANCE_BOOKING_DAYS',
      description: 'WHEN_ENABLED_BOOK_HOTELS_WITHIN_DAYS',
      placeholder: 'ENTER_NUMBER_OF_DAYS',
      inputType: 'text' as const
    }
  ];

  budgetPaymentFields = [
    {
      key: 'globalBudget',
      label: 'GLOBAL_BUDGET',
      description: 'SET_DEFAULT_BUDGET_PER_ROOM_PER_NIGHT',
      type: 'simple' as const,
      placeholder: '0'
    },
    {
      key: 'budgetFlexibility',
      label: 'BUDGET_FLEXIBILITY',
      description: 'WHEN_ENABLED_FLEXIBILITY_ON_BOOKING',
      type: 'flexibility' as const
    }
  ];

  selectStarRating(rating: number): void {
    this.policyForm.patchValue({ hotelStarRating: rating });
  }
}
