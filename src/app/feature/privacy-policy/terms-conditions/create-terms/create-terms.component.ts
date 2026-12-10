import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent } from "../../../../shared/components/inputs/select-input/select-input.component";
import { TermsService } from '../terms.service';

@Component({
  selector: 'app-create-terms',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    TextareaInputComponent,
    SelectInputComponent
  ],
  templateUrl: './create-terms.component.html',
  styleUrl: './create-terms.component.css'
})
export class CreateTermsComponent implements OnInit {
  @Output() termsCreated = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  @ViewChild('statusDropdown') statusDropdown!: SelectInputComponent;

  termsForm!: FormGroup;
  isSubmitting = false;
  status: any[] = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' }
  ];

  constructor(
    private fb: FormBuilder,
    private termsService: TermsService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit() {
    this.initializeForm();
  }

  initializeForm() {
    this.termsForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      is_active: ['active']
    });
  }

  onSubmit() {
    if (this.termsForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const termsData = {
        name: this.termsForm.value.name,
        description: this.termsForm.value.description,
        is_active: this.termsForm.value.is_active === 'active'
      };

      this.termsService.createTermsConditions(termsData).subscribe({
        next: (response) => {
          this.snackbarService.success('Terms conditions created successfully!');
          this.termsCreated.emit();
        },
        error: (error) => {
          this.snackbarService.error(error.message || 'Failed to create terms conditions');
          this.isSubmitting = false;
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel() {
    this.cancel.emit();
  }

  markFormGroupTouched() {
    Object.keys(this.termsForm.controls).forEach(key => {
      this.termsForm.get(key)?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.termsForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
      if (field.errors['minlength']) {
        return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
    }
    return '';
  }

}
