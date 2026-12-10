import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { HelpService } from '../../help.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent } from '../../../../shared/components/inputs/select-input/select-input.component';
import { FAQ } from '../faq.interface';

@Component({
  selector: 'app-faq-edit',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    TextareaInputComponent,
    SelectInputComponent
  ],
  templateUrl: './faq-edit.component.html',
  styleUrl: './faq-edit.component.css'
})
export class FaqEditComponent implements OnInit {
  @Input() faq?: FAQ | null;
  @Output() faqUpdated = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  @ViewChild('statusDropdown') statusDropdown!: SelectInputComponent;
  @ViewChild('serviceDropdown') serviceDropdown!: SelectInputComponent;

  faqForm!: FormGroup;
  isSubmitting = false;
  isLoading = true;
  status : any[] = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' }
  ]
  services : any[] = [
    { label: 'flight', value: 'flight' },
    { label: 'cruise', value: 'cruise' },
    { label: 'hotel', value: 'hotel' },
    { label: 'car rental', value: 'car rental' },
    { label: 'visa', value: 'visa' },
    { label: 'insurance', value: 'insurance' },
    { label: 'esim', value: 'esim' },
    { label: 'excursion', value: 'excursion' },
    { label: 'holidays', value: 'holidays' },
    { label: 'cab', value: 'cab' }
  ]

  constructor(
    private fb: FormBuilder,
    private helpService: HelpService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit() {
    this.initializeForm();
    this.loadFAQ();
  }

  initializeForm() {
    this.faqForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      is_active: ['active'],
      service: [""]
    });
  }

  loadFAQ() {
    if (this.faq) {
      this.populateForm(this.faq);
      this.isLoading = false;
    } else {
      this.cancel.emit();
    }
  }

  populateForm(faq: FAQ) {
    this.faqForm.patchValue({
      name: faq.name,
      description: faq.description,
      is_active: faq.is_active ? 'active' : 'inactive',
      service: faq.service || ""
    });
  }

  onSubmit() {
    if (this.faqForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const faqData = {
        id: this.faq!.id!,
        name: this.faqForm.value.name,
        description: this.faqForm.value.description,
        is_active: this.faqForm.value.is_active === 'active',
        service: this.faqForm.value.service
      };

      this.helpService.updateFAQ(this.faq!.id!, faqData).subscribe({
        next: (response) => {
          this.snackbarService.success('FAQ updated successfully!');
          this.faqUpdated.emit();
          this.loadFAQ()
        },
        error: (error) => {
          this.snackbarService.error(error.message || 'Failed to update FAQ');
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
    Object.keys(this.faqForm.controls).forEach(key => {
      this.faqForm.get(key)?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.faqForm.get(fieldName);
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

  onDropdownClick(clickedDropdown: string) {
    // Close the other dropdown when one is clicked
    if (clickedDropdown === 'status' && this.serviceDropdown) {
      this.serviceDropdown.isOpen = false;
    } else if (clickedDropdown === 'service' && this.statusDropdown) {
      this.statusDropdown.isOpen = false;
    }
  }
}
