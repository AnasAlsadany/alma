import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PrivacyService } from '../../privacy.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent } from "../../../../shared/components/inputs/select-input/select-input.component";

@Component({
  selector: 'app-create-privacy',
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
  templateUrl: './create-privacy.component.html',
  styleUrl: './create-privacy.component.css'
})
export class CreatePrivacyComponent implements OnInit {
  @Output() privacyCreated = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  @ViewChild('statusDropdown') statusDropdown!: SelectInputComponent;

  privacyForm!: FormGroup;
  isSubmitting = false;
  status: any[] = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' }
  ];

  constructor(
    private fb: FormBuilder,
    private privacyService: PrivacyService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit() {
    this.initializeForm();
  }

  initializeForm() {
    this.privacyForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      is_active: ['active']
    });
  }

  onSubmit() {
    if (this.privacyForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const privacyData = {
        name: this.privacyForm.value.name,
        description: this.privacyForm.value.description,
        is_active: this.privacyForm.value.is_active === 'active'
      };

      this.privacyService.createPrivacyPolicy(privacyData).subscribe({
        next: (response) => {
          this.snackbarService.success('Privacy policy created successfully!');
          this.privacyCreated.emit();
        },
        error: (error) => {
          this.snackbarService.error(error.message || 'Failed to create privacy policy');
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
    Object.keys(this.privacyForm.controls).forEach(key => {
      this.privacyForm.get(key)?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.privacyForm.get(fieldName);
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
