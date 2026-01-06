import { Component, inject, output } from '@angular/core';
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

  // Output event to close dialog
  closeDialog = output<void>();
  preferencesSaved = output<{ seatPreference: string; mealPreference: string }>();

  // Seat preference options
  seatPreferenceOptions: SelectOption[] = [
    { label: 'Window Seat', value: 'window' },
    { label: 'Aisle Seat', value: 'aisle' },
    { label: 'Middle Seat', value: 'middle' },
    { label: 'No Preference', value: 'none' }
  ];

  // Meal preference options
  mealPreferenceOptions: SelectOption[] = [
    { label: 'Vegetarian', value: 'vegetarian' },
    { label: 'Non-Vegetarian', value: 'non-vegetarian' },
    { label: 'Vegan', value: 'vegan' },
    { label: 'Gluten-Free', value: 'gluten-free' },
    { label: 'Halal', value: 'halal' },
    { label: 'Kosher', value: 'kosher' },
    { label: 'No Preference', value: 'none' }
  ];

  // Preferences form
  preferencesForm: FormGroup = this.fb.group({
    seatPreference: [null, [Validators.required]],
    mealPreference: [null, [Validators.required]]
  });

  onSavePreferences() {
    if (this.preferencesForm.valid) {
      console.log('Preferences saved:', this.preferencesForm.value);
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
