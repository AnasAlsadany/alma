import { Component, inject, output, input, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { SelectInputComponent, SelectOption } from "shared/components/inputs/select-input/select-input.component";

@Component({
  selector: 'app-add-preferences-dialog',
  imports: [CustomBtnComponent, SelectInputComponent, TranslateModule,ReactiveFormsModule],
  templateUrl: './add-preferences-dialog.component.html',
  styleUrl: './add-preferences-dialog.component.css'
})
export class AddPreferencesDialogComponent {
  private readonly fb = inject(FormBuilder);

  // Input: Preferences from flight details
  seatPreferences = input<string[]>([]);
  mealPreferences = input<string[]>([]);

  // Output event to close dialog
  closeDialog = output<void>();
  preferencesSaved = output<{ seatPreference: string; mealPreference: string }>();

  // Helper function to capitalize and format preference strings
  private formatPreferenceLabel(value: string): string {
    return value
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  // Seat preference options - transformed from flight details or fallback to default
  readonly seatPreferenceOptions = computed<SelectOption[]>(() => {
    const preferences = this.seatPreferences();
    if (preferences && preferences.length > 0) {
      // Use preferences from flight details
      return preferences.map(pref => ({
        label: this.formatPreferenceLabel(pref),
        value: pref
      }));
    }
    // Fallback to default options if no preferences provided
    return [
      { label: 'Window Seat', value: 'window' },
      { label: 'Aisle Seat', value: 'aisle' },
      { label: 'Middle Seat', value: 'middle' },
      { label: 'No Preference', value: 'none' }
    ];
  });

  // Meal preference options - transformed from flight details or fallback to default
  readonly mealPreferenceOptions = computed<SelectOption[]>(() => {
    const preferences = this.mealPreferences();
    if (preferences && preferences.length > 0) {
      // Use preferences from flight details
      return preferences.map(pref => ({
        label: this.formatPreferenceLabel(pref),
        value: pref
      }));
    }
    // Fallback to default options if no preferences provided
    return [
      { label: 'Vegetarian', value: 'vegetarian' },
      { label: 'Non-Vegetarian', value: 'non-vegetarian' },
      { label: 'Vegan', value: 'vegan' },
      { label: 'Gluten-Free', value: 'gluten-free' },
      { label: 'Halal', value: 'halal' },
      { label: 'Kosher', value: 'kosher' },
      { label: 'No Preference', value: 'none' }
    ];
  });

  // Preferences form
  preferencesForm: FormGroup = this.fb.group({
    seatPreference: [null, [Validators.required]],
    mealPreference: [null, [Validators.required]]
  });

  onSavePreferences() {
    if (this.preferencesForm.valid) {
      this.preferencesSaved.emit(this.preferencesForm.value);
      this.preferencesForm.reset();
      this.closeDialog.emit();
    }
  }

  onCancel() {
    this.preferencesForm.reset();
    this.closeDialog.emit();
  }
}
