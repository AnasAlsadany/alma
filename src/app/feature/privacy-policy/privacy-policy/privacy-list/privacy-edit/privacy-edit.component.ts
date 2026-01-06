import { Component, OnInit, OnChanges, SimpleChanges, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PrivacyService } from '../../../privacy.service';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent } from "../../../../../shared/components/inputs/select-input/select-input.component";
import { PrivacyPolicy } from '../privacy.interface';

@Component({
  selector: 'app-privacy-edit',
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
  templateUrl: './privacy-edit.component.html',
  styleUrl: './privacy-edit.component.css'
})
export class PrivacyEditComponent implements OnInit, OnChanges {
  @Input() privacy!: PrivacyPolicy;
  @Output() privacyUpdated = new EventEmitter<void>();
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

  ngOnChanges(changes: SimpleChanges) {
    if (changes['privacy'] && this.privacy && this.privacyForm) {
      this.updateFormValues();
    }
  }

  initializeForm() {
    this.privacyForm = this.fb.group({
      name: [this.privacy?.name || '', [Validators.required, Validators.minLength(3)]],
      description: [this.privacy?.description || '', [Validators.required, Validators.minLength(10)]],
      is_active: [this.privacy?.is_active ? 'active' : 'inactive']
    });
  }

  updateFormValues() {
    if (this.privacy && this.privacyForm) {
      this.privacyForm.patchValue({
        name: this.privacy.name || '',
        description: this.privacy.description || '',
        is_active: this.privacy.is_active ? 'active' : 'inactive'
      });
    }
  }

  onSubmit() {
    if (this.privacyForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const privacyData = {
        name: this.privacyForm.value.name,
        description: this.privacyForm.value.description,
        is_active: this.privacyForm.value.is_active === 'active'
      };

      this.privacyService.updatePrivacyPolicy(this.privacy.id!, privacyData).subscribe({
        next: (response) => {
          this.snackbarService.success('Privacy policy updated successfully!');
          this.privacyUpdated.emit();
        },
        error: (error) => {
          this.snackbarService.error(error.message || 'Failed to update privacy policy');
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
