import { Component, effect, inject, output, input, computed, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { SelectInputComponent, SelectOption } from "shared/components/inputs/select-input/select-input.component";

function hasPreferenceValue(value: unknown): boolean {
  return typeof value === 'string' ? value.trim().length > 0 : value != null && value !== '';
}

const atLeastOnePreferenceValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const seatPreference = control.get('seatPreference')?.value;
  const mealPreference = control.get('mealPreference')?.value;
  return hasPreferenceValue(seatPreference) || hasPreferenceValue(mealPreference)
    ? null
    : { atLeastOnePreference: true };
};

@Component({
  selector: 'app-add-preferences-dialog',
  imports: [CustomBtnComponent, SelectInputComponent, TranslateModule, ReactiveFormsModule],
  templateUrl: './add-preferences-dialog.component.html',
  styleUrl: './add-preferences-dialog.component.css'
})
export class AddPreferencesDialogComponent {
  private readonly fb = inject(FormBuilder);

  seatPreferences = input<string[]>([]);
  mealPreferences = input<string[]>([]);
  initialSeatPreference = input<string | null>(null);
  initialMealPreference = input<string | null>(null);

  closeDialog = output<void>();
  preferencesSaved = output<{ seatPreference: string | null; mealPreference: string | null }>();

  readonly submitted = signal(false);
  readonly isEditMode = computed(
    () => !!this.initialSeatPreference() || !!this.initialMealPreference(),
  );

  showAtLeastOneError(): boolean {
    return this.submitted() && this.preferencesForm.hasError('atLeastOnePreference');
  }

  private formatPreferenceLabel(value: string): string {
    return value
      .split(/[_-]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  readonly seatPreferenceOptions = computed<SelectOption[]>(() => {
    const preferences = this.seatPreferences();
    if (preferences && preferences.length > 0) {
      return preferences.map(pref => ({
        label: this.formatPreferenceLabel(pref),
        value: pref
      }));
    }
    return [
      { label: 'Window Seat', value: 'window' },
      { label: 'Aisle Seat', value: 'aisle' },
      { label: 'Middle Seat', value: 'middle' },
    ];
  });

  readonly mealPreferenceOptions = computed<SelectOption[]>(() => {
    const preferences = this.mealPreferences();
    if (preferences && preferences.length > 0) {
      return preferences.map(pref => ({
        label: this.formatPreferenceLabel(pref),
        value: pref
      }));
    }
    return [
      { label: 'Vegetarian', value: 'vegetarian' },
      { label: 'Non-Vegetarian', value: 'non-vegetarian' },
      { label: 'Vegan', value: 'vegan' },
    ];
  });

  preferencesForm: FormGroup = this.fb.group({
    seatPreference: [null],
    mealPreference: [null]
  }, { validators: [atLeastOnePreferenceValidator] });

  constructor() {
    effect(() => {
      this.preferencesForm.patchValue({
        seatPreference: this.initialSeatPreference() || null,
        mealPreference: this.initialMealPreference() || null,
      });
    });
  }

  onSavePreferences() {
    this.submitted.set(true);
    this.preferencesForm.markAllAsTouched();
    if (this.preferencesForm.invalid) {
      return;
    }
    const seatPreference = this.normalizePreference(this.preferencesForm.value.seatPreference);
    const mealPreference = this.normalizePreference(this.preferencesForm.value.mealPreference);
    this.preferencesSaved.emit({ seatPreference, mealPreference });
    this.closeDialog.emit();
  }

  onCancel() {
    this.closeDialog.emit();
  }

  private normalizePreference(value: unknown): string | null {
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  }
}
