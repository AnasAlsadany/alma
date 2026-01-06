import { Component, OnInit, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from '../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { ClientService } from '../../../client/services/client.service';
import { CreditControlService } from '../../service/credit-control.service';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';


@Component({
  selector: 'app-create-credit-control',
  imports: [
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    SelectInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './create-credit-control.component.html',
  styleUrl: './create-credit-control.component.css',
})

export class CreateCreditControlComponent implements OnInit {
  private translate = inject(TranslateService);
  creditControlForm!: FormGroup;
  corporateOptions: SelectOption[] = [];
  loading: boolean = false;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private clientService: ClientService,
    private creditControlService: CreditControlService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit() {
    this.initializeForm();
    this.getAllCorporates();
  }

  get transactionPurposeOptions(): SelectOption[] {
    return [
      { value: 'top-up', label: this.translate.instant('TOP_UP') },
      { value: 'gift_voucher', label: this.translate.instant('GIFT_VOUCHER') },
      { value: 'cashback', label: this.translate.instant('CASHBACK') },
      {
        value: 'manual_credit',
        label: this.translate.instant('MANUAL_CREDIT'),
      },
    ];
  }

  getAllCorporates() {
    this.loading = true;
    this.clientService.getAllCorporates(1, 100).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.corporateOptions = res.data.map((corporate: any) => ({
            value: corporate.id.toString(),
            label: corporate.name,
          }));
        } else if (res.data) {
          // Handle case where response structure is different
          this.corporateOptions = res.data.map((corporate: any) => ({
            value: corporate.id.toString(),
            label: corporate.name,
          }));
        }
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error fetching corporates:', error);
        this.snackbarService.error(
          error.error?.message ||
            this.translate.instant('FAILED_TO_LOAD_CORPORATES') ||
            'Failed to load corporates'
        );
        this.loading = false;
      },
    });
  }

  initializeForm() {
    this.creditControlForm = this.fb.group({
      corporate: ['', [Validators.required]],
      amount: [0, [Validators.required, Validators.min(0)]],
      noteType: ['credit', [Validators.required]],
      transactionPurpose: ['', [Validators.required]],
      description: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  onSave() {
    if (this.creditControlForm.valid) {
      const formValue = this.creditControlForm.value;

      // Map noteType to transaction_type
      // credit -> deposit, debit -> transfer
      const transactionType =
        formValue.noteType === 'credit' ? 'deposit' : 'transfer';

      // Use user_id instead of corporate_id (same as wallet component)
      const requestData = {
        user_id: Number(formValue.corporate),
        amount: formValue.amount,
        description: formValue.description,
        transaction_type: transactionType,
        transaction_purpose: formValue.transactionPurpose,
      };

      this.loading = true;
      this.creditControlService.chargeCorporate(requestData).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.snackbarService.success(
              res.message ||
                this.translate.instant('CREDIT_CONTROL_CREATED_SUCCESSFULLY') ||
                'Credit control created successfully'
            );
            this.router.navigate(['/alma/credit-control']);
          } else {
            this.snackbarService.error(
              res.message ||
                this.translate.instant('FAILED_TO_CREATE_CREDIT_CONTROL') ||
                'Failed to create credit control'
            );
            this.loading = false;
          }
        },
        error: (error: any) => {
          console.error('Error creating credit control:', error);
          this.snackbarService.error(
            error.error?.message ||
              this.translate.instant('FAILED_TO_CREATE_CREDIT_CONTROL') ||
              'Failed to create credit control'
          );
          this.loading = false;
        },
      });
    } else {
      this.creditControlForm.markAllAsTouched();
    }
  }

  onCancel() {
    this.router.navigate(['/alma/credit-control']);
  }

  // Error message methods
  getFieldError(fieldName: string): string {
    const field = this.creditControlForm.get(fieldName);
    if (field && field.invalid && (field.dirty || field.touched)) {
      if (field.errors?.['required']) {
        return this.translate.instant(
          this.getFieldErrorKey(fieldName, 'required')
        );
      }
      if (field.errors?.['min']) {
        return this.translate.instant('AMOUNT_MUST_BE_GREATER_THAN_ZERO');
      }
      if (field.errors?.['minlength']) {
        const minLength = field.errors?.['minlength'].requiredLength;
        const message = this.translate.instant('DESCRIPTION_MIN_LENGTH');
        return message.replace('{minLength}', minLength.toString());
      }
    }
    return '';
  }

  private getFieldErrorKey(fieldName: string, errorType: string): string {
    const errorKeys: { [key: string]: { [key: string]: string } } = {
      corporate: {
        required: 'CORPORATE_REQUIRED',
      },
      amount: {
        required: 'AMOUNT_REQUIRED',
      },
      noteType: {
        required: 'NOTE_TYPE_REQUIRED',
      },
      transactionPurpose: {
        required: 'TRANSACTION_PURPOSE_REQUIRED',
      },
      description: {
        required: 'DESCRIPTION_REQUIRED',
      },
    };
    return errorKeys[fieldName]?.[errorType] || 'FIELD_REQUIRED';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.creditControlForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
