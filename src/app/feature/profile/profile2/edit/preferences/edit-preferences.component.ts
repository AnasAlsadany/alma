import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { Preferences } from '../../interfaces/profile.interface';


@Component({
  standalone: true,
  selector: 'app-edit-preferences',
  imports: [ReactiveFormsModule, CommonModule, SelectInputComponent],
  templateUrl: './edit-preferences.component.html',
  styleUrls: ['./edit-preferences.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditPreferencesComponent implements OnInit {
  @Input() preferencesDetails: Preferences | undefined = {
    seatPreferences: '',
    meal: '',
    frequentFlyerNumber: '345',
    frequentFlyerAirlines: '',
    travelAlerts: true,
    allBillingEntities: true
  };

  @Output() dataToParent = new EventEmitter<Preferences>();
  @Output() cancelEdit = new EventEmitter<void>();

  preferencesForm!: FormGroup;
  originalDetails = signal<Preferences>({
    seatPreferences: '',
    meal: '',
    frequentFlyerNumber: '345',
    frequentFlyerAirlines: '',
    travelAlerts: true,
    allBillingEntities: true
  });

  // Options for custom select components
  seatPreferencesOptions: SelectOption[] = [
    { value: '', label: 'Select' },
    { value: 'window', label: 'Window' },
    { value: 'aisle', label: 'Aisle' },
    { value: 'middle', label: 'Middle' },
    { value: 'exit-row', label: 'Exit Row' }
  ];

  mealOptions: SelectOption[] = [
    { value: '', label: 'Select' },
    { value: 'vegetarian', label: 'Vegetarian' },
    { value: 'non-vegetarian', label: 'Non-Vegetarian' },
    { value: 'vegan', label: 'Vegan' },
    { value: 'halal', label: 'Halal' },
    { value: 'kosher', label: 'Kosher' },
    { value: 'gluten-free', label: 'Gluten-Free' }
  ];

  frequentFlyerAirlinesOptions: SelectOption[] = [
    { value: '', label: 'Select' },
    { value: 'saudia', label: 'Saudia' },
    { value: 'emirates', label: 'Emirates' },
    { value: 'qatar', label: 'Qatar Airways' },
    { value: 'etihad', label: 'Etihad Airways' },
    { value: 'flynas', label: 'Flynas' },
    { value: 'other', label: 'Other' }
  ];

  constructor(private fb: FormBuilder) { }

  ngOnInit() {
    if (this.preferencesDetails) {
      this.originalDetails.set({ ...this.preferencesDetails });
    }
    this.initializeForm();
  }

  initializeForm() {
    const data = this.preferencesDetails || this.originalDetails();
    this.preferencesForm = this.fb.group({
      seatPreferences: [data.seatPreferences || '', [Validators.required]],
      meal: [data.meal || '', [Validators.required]],
      frequentFlyerNumber: [data.frequentFlyerNumber || '345', [Validators.required]],
      frequentFlyerAirlines: [data.frequentFlyerAirlines || '', [Validators.required]],
    });
  }

  hasError(controlName: string): boolean {
    const control = this.preferencesForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(controlName: string): string {
    const control = this.preferencesForm.get(controlName);
    if (control && control.errors) {
      if (control.errors['required']) {
        return `${this.getFieldLabel(controlName)} is required`;
      }
    }
    return '';
  }

  getFieldLabel(controlName: string): string {
    const labels: { [key: string]: string } = {
      seatPreferences: 'Seat preferences',
      meal: 'Meal',
      frequentFlyerNumber: 'Frequent flyer number',
      frequentFlyerAirlines: 'Frequent flyer airlines'
    };
    return labels[controlName] || controlName;
  }

  getFormErrors(): string[] {
    const errors: string[] = [];
    Object.keys(this.preferencesForm.controls).forEach(key => {
      const control = this.preferencesForm.get(key);
      if (control && control.errors) {
        Object.keys(control.errors).forEach(errorKey => {
          if (errorKey === 'required') {
            errors.push(`${this.getFieldLabel(key)} is required`);
          }
        });
      }
    });
    return errors;
  }

  cancelEditAction() {
    this.preferencesForm.patchValue(this.originalDetails());
    this.cancelEdit.emit();
  }

  updatePreferences() {
    if (this.preferencesForm.valid) {
      const formData = this.preferencesForm.value;

      this.originalDetails.set({ ...this.originalDetails(), ...formData });
      this.dataToParent.emit(this.originalDetails());
    } else {
      this.preferencesForm.markAllAsTouched();
      const errors = this.getFormErrors();
      alert(`Please fix the following errors:\n${errors.join('\n')}`);
    }
  }

  toggle(x: number) {
    if (x == 1) {
      this.originalDetails.update(details => ({ ...details, travelAlerts: !details.travelAlerts }));
    }
    else if (x == 2) {
      this.originalDetails.update(details => ({ ...details, allBillingEntities: !details.allBillingEntities }));
    }
  }
}
