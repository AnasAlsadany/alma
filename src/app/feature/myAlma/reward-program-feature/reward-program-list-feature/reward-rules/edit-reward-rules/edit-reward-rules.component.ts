import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import {
  RadioInputComponent,
  RadioOption,
} from '../../../../../../shared/components/inputs/radio-input/radio-input.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../../shared/components/inputs/select-input/select-input.component';

@Component({
  selector: 'app-edit-reward-rules',
  imports: [
    CustomBtnComponent,
    RouterLink,
    TranslateModule,
    ReactiveFormsModule,
    RadioInputComponent,
    SelectInputComponent,
  ],
  templateUrl: './edit-reward-rules.component.html',
  styleUrl: './edit-reward-rules.component.css',
})
export class EditRewardRulesComponent {
  private readonly router = inject(Router);

  readonly rewardRulesListPath =
    '/alma/reward-program/reward-program/reward-list/reward-rules';

  rewardRuleData: any = {
    id: 1,
    serviceCategory: 'Select Specific Service',
    serviceType: 'train',
    bookingType: 'both',
    pointsEarned: '0.3',
    conversionRate: '3',
    status: 'inactive',
  };

  formData = new FormGroup({
    serviceCategory: new FormControl(
      this.rewardRuleData.serviceCategory,
      Validators.required,
    ),
    serviceType: new FormControl(
      this.rewardRuleData.serviceType,
      Validators.required,
    ),
    bookingType: new FormControl(
      this.rewardRuleData.bookingType,
      Validators.required,
    ),
    pointsEarned: new FormControl(
      this.rewardRuleData.pointsEarned,
      Validators.required,
    ),
    conversionRate: new FormControl(
      this.rewardRuleData.conversionRate,
      Validators.required,
    ),
    status: new FormControl(this.rewardRuleData.status, Validators.required),
  });

  serviceCategoryOptions: RadioOption[] = [
    { value: 'all service', label: 'ALL_SERVICES' },
    { value: 'Select Specific Service', label: 'SELECT_SPECIFIC_SERVICE' },
  ];

  serviceTypeOptions: SelectOption[] = [
    { value: 'flight', label: 'Flight' },
    { value: 'hotel', label: 'Hotel' },
    { value: 'car', label: 'Car Rental' },
    { value: 'train', label: 'Train' },
    { value: 'bus', label: 'Bus' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'visa', label: 'Visa' },
    { value: 'cruise', label: 'Cruise' },
    { value: 'holidays', label: 'Holidays' },
    { value: 'excursion', label: 'Excursion' },
  ];

  bookingTypeOptions: SelectOption[] = [
    { value: 'corporate', label: 'Corporate' },
    { value: 'personal', label: 'Personal' },
    { value: 'both', label: 'Both' },
  ];

  pointsEarnedOptions: SelectOption[] = [
    { value: '0.1', label: '0.1 pts per SAR' },
    { value: '0.2', label: '0.2 pts per SAR' },
    { value: '0.3', label: '0.3 pts per SAR' },
    { value: '0.4', label: '0.4 pts per SAR' },
    { value: '0.5', label: '0.5 pts per SAR' },
    { value: '0.6', label: '0.6 pts per SAR' },
    { value: '0.7', label: '0.7 pts per SAR' },
    { value: '0.8', label: '0.8 pts per SAR' },
    { value: '0.9', label: '0.9 pts per SAR' },
    { value: '1.0', label: '1.0 pts per SAR' },
  ];

  conversionRateOptions: SelectOption[] = [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
    { value: '5', label: '5' },
  ];

  statusOptions: SelectOption[] = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ];

  onCancel(): void {
    this.router.navigate([this.rewardRulesListPath]);
  }

  onUpdate(): void {
    this.router.navigate([this.rewardRulesListPath]);
  }
}
