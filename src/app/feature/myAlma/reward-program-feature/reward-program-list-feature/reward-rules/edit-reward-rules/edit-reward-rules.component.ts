import { Component } from '@angular/core';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  RadioOption,
  RadioInputComponent,
} from '../../../../../../shared/components/inputs/radio-input/radio-input.component';
import {
  SelectOption,
  SelectInputComponent,
} from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-edit-reward-rules',
  imports: [
    CustomBtnComponent,
    PageHeadComponent,
    TranslateModule,
    ReactiveFormsModule,
    RadioInputComponent,
    SelectInputComponent,
    CommonModule,
  ],
  templateUrl: './edit-reward-rules.component.html',
  styleUrl: './edit-reward-rules.component.css',
})
export class EditRewardRulesComponent {
  formData: FormGroup;
  rewardRuleData: any = {
    id: 1,
    serviceCategory: 'Select Specific Service',
    serviceType: 'train',
    bookingType: 'both',
    pointsEarned: '0.3',
    conversionRate: '3',
    status: 'inactive',
  };

  id: string;
  constructor(private router: Router, private route: ActivatedRoute) {
    this.id = this.route.snapshot.params['id'];
    this.formData = new FormGroup({
      serviceCategory: new FormControl(
        this.rewardRuleData.serviceCategory,
        Validators.required
      ),
      serviceType: new FormControl(
        this.rewardRuleData.serviceType,
        Validators.required
      ),
      bookingType: new FormControl(
        this.rewardRuleData.bookingType,
        Validators.required
      ),
      pointsEarned: new FormControl(
        this.rewardRuleData.pointsEarned,
        Validators.required
      ),
      conversionRate: new FormControl(
        this.rewardRuleData.conversionRate,
        Validators.required
      ),
      status: new FormControl(this.rewardRuleData.status, Validators.required),
    });
  }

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

  onCancel() {
    this.router.navigate([
      '/corporate/reward-program/reward-program/reward-list/reward-rules',
    ]);
  }
  onUpdate() {
    this.router.navigate([
      '/corporate/reward-program/reward-program/reward-list/reward-rules',
    ]);
  }
}
