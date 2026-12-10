import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import {
  RadioInputComponent,
  RadioOption,
} from '../../../../../../shared/components/inputs/radio-input/radio-input.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../../shared/components/inputs/select-input/select-input.component';

@Component({
  selector: 'app-create-reward-rules',
  imports: [
    CustomBtnComponent,
    PageHeadComponent,
    TranslateModule,
    ReactiveFormsModule,
    RadioInputComponent,
    SelectInputComponent,
  ],
  templateUrl: './create-reward-rules.component.html',
  styleUrl: './create-reward-rules.component.css',
})
export class CreateRewardRulesComponent {
  private readonly router = inject(Router);

  formData = new FormGroup({
    serviceCategory: new FormControl('all service', Validators.required),
    serviceType: new FormControl('', Validators.required),
    bookingType: new FormControl('', Validators.required),
    pointsEarned: new FormControl('', Validators.required),
    conversionRate: new FormControl('', Validators.required),
    status: new FormControl('', Validators.required),
  });

  serviceCategoryOptions: RadioOption[] = [
    { value: 'all service', label: 'ALL_SERVICES' },
    { value: 'Select Specific Service', label: 'SELECT_SPECIFIC_SERVICE' },
  ];

  serviceTypeOptions: SelectOption[] = [
    { value: 'flight', label: 'flight' },
    { value: 'hotel', label: 'hotel' },
    { value: 'car', label: 'car' },
    { value: 'train', label: 'train' },
    { value: 'bus', label: 'bus' },
  ];

  bookingTypeOptions: SelectOption[] = [
    { value: 'corporate', label: 'Corporate' },
    { value: 'personal', label: 'Personal' },
    { value: 'both', label: 'Both' },
  ];

  pointsEarnedOptions: SelectOption[] = [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
    { value: '5', label: '5' },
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
    this.router.navigate([
      '/alma/reward-program/reward-program/reward-list/reward-rules',
    ]);
  }

  onSave(): void {
    this.router.navigate([
      '/alma/reward-program/reward-program/reward-list/reward-rules',
    ]);
  }
}
