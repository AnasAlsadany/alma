import { UpperCasePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TextareaInputComponent } from '../../../../../shared/components/inputs/textarea-input/textarea-input.component';

@Component({
  selector: 'app-edit-cashback-schema',
  imports: [
    UpperCasePipe,
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    TextareaInputComponent,
  ],
  templateUrl: './edit-cashback-schema.component.html',
  styleUrl: './edit-cashback-schema.component.css',
})
export class EditCashbackSchemaComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  cashbackSchemaForm: FormGroup = this.fb.group({
    tierLevel: ['', [Validators.required]],
    services: ['', [Validators.required]],
    period: ['', [Validators.required]],
    startDate: ['', [Validators.required]],
    minimumAmount: [0, [Validators.required, Validators.min(0)]],
    maximumAmount: [0, [Validators.required, Validators.min(0)]],
    incentivePercentage: [
      '',
      [Validators.required, Validators.min(0), Validators.max(100)],
    ],
    applicableRules: ['', [Validators.required]],
    exclusionRules: [''],
  });

  schemaId: string | null = null;

  serviceOptions: SelectOption[] = [
    { label: 'Flight', value: 'flight' },
    { label: 'Hotel', value: 'hotel' },
    { label: 'Car Rental', value: 'car_rental' },
    { label: 'Train', value: 'train' },
    { label: 'Insurance', value: 'insurance' },
  ];

  periodOptions: SelectOption[] = [
    { label: 'Monthly', value: 'monthly' },
    { label: 'Quarterly', value: 'quarterly' },
    { label: 'Yearly', value: 'yearly' },
  ];

  constructor() {
    this.cashbackSchemaForm.addValidators(() => {
      const minAmount = this.cashbackSchemaForm.get('minimumAmount')?.value;
      const maxAmount = this.cashbackSchemaForm.get('maximumAmount')?.value;
      if (minAmount && maxAmount && maxAmount < minAmount) {
        return { maxAmountLessThanMin: true };
      }
      return null;
    });
  }

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.schemaId = params['id'];
        if (this.schemaId) {
          this.loadSchemaData(this.schemaId);
        }
      });
  }

  private loadSchemaData(_id: string): void {
    this.cashbackSchemaForm.patchValue({
      tierLevel: '1',
      services: ['flight'],
      period: 'monthly',
      startDate: new Date(),
      minimumAmount: 1000,
      maximumAmount: 5000,
      incentivePercentage: 5,
      applicableRules: 'Sample applicable rules text',
      exclusionRules: 'Sample exclusion rules text',
    });
  }

  onCancel(): void {
    this.router.navigate(['/alma/cashback/list/cashback']);
  }

  onUpdate(): void {
    if (this.cashbackSchemaForm.valid) {
      return;
    }
    this.cashbackSchemaForm.markAllAsTouched();
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.cashbackSchemaForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getFieldError(fieldName: string): string {
    const control = this.cashbackSchemaForm.get(fieldName);
    if (!control || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required';
    }
    if (control.errors['min']) {
      return `Minimum value is ${control.errors['min'].min}`;
    }
    if (control.errors['max']) {
      return `Maximum value is ${control.errors['max'].max}`;
    }
    if (control.errors['maxAmountLessThanMin']) {
      return 'Maximum amount must be greater than or equal to minimum amount';
    }

    return 'Invalid value';
  }
}
