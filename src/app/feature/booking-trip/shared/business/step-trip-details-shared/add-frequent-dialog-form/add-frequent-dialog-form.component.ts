import { Component, inject, output, input, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { SelectInputComponent, SelectOption } from "shared/components/inputs/select-input/select-input.component";
import { InputTextComponent } from "shared/components/inputs";
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-frequent-dialog-form',
  imports: [CustomBtnComponent, SelectInputComponent, InputTextComponent, ReactiveFormsModule,TranslateModule],
  templateUrl: './add-frequent-dialog-form.component.html',
  styleUrl: './add-frequent-dialog-form.component.css'
})
export class AddFrequentDialogFormComponent {
  private readonly fb = inject(FormBuilder);

  // Input: Frequent flyer airlines from flight details
  frequentFlyerAirlines = input<Array<{ id: number; name: string; code: string }>>([]);

  // Output events
  closeDialog = output<void>();
  frequentFlyerSaved = output<{ airline: string; flyerNumber: string }>();

  // Airline options - transformed from flight details or fallback to default
  readonly airlineOptions = computed<SelectOption[]>(() => {
    const airlines = this.frequentFlyerAirlines();
    if (airlines && airlines.length > 0) {
      // Use airlines from flight details
      return airlines.map(airline => ({
        label: airline.name,
        value: airline.code || airline.id.toString()
      }));
    }
    // Fallback to default options if no airlines provided
    return [
      { label: 'Saudi Arabian Airlines', value: 'saudia' },
      { label: 'Emirates', value: 'emirates' },
      { label: 'Qatar Airways', value: 'qatar' },
      { label: 'Etihad Airways', value: 'etihad' },
      { label: 'Flynas', value: 'flynas' },
      { label: 'Flyadeal', value: 'flyadeal' },
      { label: 'Turkish Airlines', value: 'turkish' },
      { label: 'Lufthansa', value: 'lufthansa' },
      { label: 'British Airways', value: 'british' },
      { label: 'Air France', value: 'airfrance' },
      { label: 'Other', value: 'other' }
    ];
  });

  // Frequent flyer form
  frequentFlyerForm: FormGroup = this.fb.group({
    airline: [null, [Validators.required]],
    flyerNumber: [null, [Validators.required]]
  });

  onSaveFrequentFlyer() {
    if (this.frequentFlyerForm.valid) {
      console.log('Frequent flyer saved:', this.frequentFlyerForm.value);
      this.frequentFlyerSaved.emit(this.frequentFlyerForm.value);
      this.frequentFlyerForm.reset();
      this.closeDialog.emit();
    }
  }

  onCancel() {
    this.frequentFlyerForm.reset();
    this.closeDialog.emit();
  }
}
