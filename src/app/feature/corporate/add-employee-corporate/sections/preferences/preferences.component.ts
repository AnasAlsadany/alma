import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';

export interface PreferencesData {
  seatPreferences: string;
  meal: string;
}

@Component({
  selector: 'app-preferences',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent
  ],
  templateUrl: './preferences.component.html',
  styleUrls: ['./preferences.component.css' , '../../add-employee-corporate.component.css'   ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PreferencesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: PreferencesData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<PreferencesData>();
  @Output() validityChange = new EventEmitter<boolean>();

  preferencesForm: FormGroup;

  // Sample data - in real app, these would come from services
  seatPreferencesOptions: SelectOption[] = [
    { label: 'Window', value: 'window' },
    { label: 'Aisle', value: 'aisle' },
    { label: 'Middle', value: 'middle' },
    { label: 'Exit Row', value: 'exit_row' },
    { label: 'Bulkhead', value: 'bulkhead' }
  ];

  mealOptions: SelectOption[] = [
    { label: 'Vegetarian', value: 'vegetarian' },
    { label: 'Non-Vegetarian', value: 'non_vegetarian' },
    { label: 'Vegan', value: 'vegan' },
    { label: 'Halal', value: 'halal' },
    { label: 'Kosher', value: 'kosher' },
    { label: 'Gluten Free', value: 'gluten_free' },
    { label: 'No Preference', value: 'no_preference' }
  ];

  constructor(private fb: FormBuilder) {
    this.preferencesForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.initialData) {
      this.preferencesForm.patchValue(this.initialData);
    }

    this.preferencesForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.preferencesForm.valid);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      seatPreferences: [''],
      meal: ['']
    });
  }

  getFormData(): PreferencesData {
    return this.preferencesForm.value;
  }

  isFormValid(): boolean {
    return this.preferencesForm.valid;
  }

  // Public method to mark all fields as touched for validation display
  public markAllFieldsAsTouched(): void {
    this.preferencesForm.markAllAsTouched();
  }
}
