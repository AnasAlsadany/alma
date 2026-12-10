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
import { SelectInputComponent, InputTextComponent } from '../../../../shared/components/inputs';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";

@Component({
  selector: 'app-flight-policy',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    BookingFareSectionComponent,
    BookingRulesSectionComponent,
    BudgetPaymentSectionComponent,
    ApprovalWalletSectionComponent,
    SelectInputComponent,
    InputTextComponent,
    PageHeadComponent
],
  templateUrl: './flight-policy.component.html',
  styleUrl: './flight-policy.component.css'
})
export class FlightPolicyComponent extends BasePolicyComponent {


  createForm(): FormGroup {
    return this.fb.group({
      policyName: ['Default Travel Policy', Validators.required],
      classification: ['', Validators.required],

      // Booking Fare
      bookingFareEnabled: [true],
      fareClass: [''],
      fareClassEnabled: [true],
      fareCategory: [''],
      fareCategoryEnabled: [true],
      fareType: ['all'],
      fareTypeEnabled: [true],

      // Booking Rules
      bookingRulesEnabled: [true],
      advanceBookingDaysEnabled: [true],
      advanceBookingDays: [''],

      // Budget and Payment
      budgetAndPaymentEnabled: [true],
      returnEnabled: [true],
      returnValue: ['10'],
      returnOperator: ['less'],
      returnFareType: ['cheapest'],
      returnMaxValue: ['10'],
      onewayEnabled: [true],
      onewayValue: ['10'],
      onewayOperator: ['less'],
      onewayFareType: ['recommended'],
      onewayMaxValue: ['10'],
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
      key: 'fareClass',
      label: 'FARE_CLASS',
      description: 'DEFAULT_CABIN_CLASS_ALLOWED',
      placeholder: 'SELECT_CLASS',
      options: [
        { label: 'ECONOMY', value: 'economy' },
        { label: 'BUSINESS', value: 'business' },
        { label: 'FIRST_CLASS', value: 'first' }
      ],
      hasToggle: true ,
    },
    {
      key: 'fareCategory',
      label: 'FARE_CATEGORY',
      description: 'PICK_FARE_TYPES',
      placeholder: 'SELECT_CATEGORY',
      options: [
        { label: 'ALL_FARE', value: 'all' },
        { label: 'BUDGET', value: 'budget' },
        { label: 'STANDARD', value: 'standard' }
      ],
      hasToggle: true ,
      multiple: true

    },
    {
      key: 'fareType',
      label: 'FARE_TYPE',
      description: 'ALL_FARE_TYPES_ALLOWED',
      placeholder: 'ALL_FARE',
      options: [
        { label: 'ALL_FARE', value: 'all' }
      ],
      hasToggle: true
    }
  ];

  bookingRulesFields = [
    {
      key: 'advanceBookingDays',
      label: 'ADVANCE_BOOKING_DAYS',
      description: 'WHEN_ENABLED_BOOK_FLIGHTS_WITHIN_DAYS',
      placeholder: 'ENTER_NUMBER_OF_DAYS',
      inputType: 'select' as const,
      options: [
        { label: '1', value: '1' },
        { label: '2', value: '2' },
        { label: '3', value: '3' },
        { label: '4', value: '4' },
        { label: '5', value: '5' }
      ]
    }
  ];

  budgetPaymentFields = [
    {
      key: 'return',
      label: 'RETURN',
      description: 'SET_BUDGET_FOR_RETURN_FLIGHT',
      type: 'complex' as const,
      hasToggle: true
    },
    {
      key: 'oneway',
      label: 'ONEWAY',
      description: 'SET_BUDGET_FOR_ONEWAY_FLIGHT',
      type: 'complex' as const,
      hasToggle: true
    },
    {
      key: 'budgetFlexibility',
      label: 'BUDGET_FLEXIBILITY',
      description: 'WHEN_ENABLED_FLEXIBILITY_ON_BOOKING',
      type: 'flexibility' as const
    }
  ];
}
