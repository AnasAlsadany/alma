import { Component, computed, effect, inject, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { SelectInputComponent, SelectOption } from "shared/components/inputs/select-input/select-input.component";
import { InputTextComponent } from "shared/components/inputs";
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-frequent-dialog-form',
  imports: [CustomBtnComponent, SelectInputComponent, InputTextComponent, ReactiveFormsModule, TranslateModule],
  templateUrl: './add-frequent-dialog-form.component.html',
  styleUrl: './add-frequent-dialog-form.component.css'
})
export class AddFrequentDialogFormComponent {
  private readonly fb = inject(FormBuilder);

  frequentFlyerAirlines = input<Array<{ id: number; name: string; code: string }>>([]);
  initialAirline = input<string | null>(null);
  initialFlyerNumber = input<string | null>(null);

  closeDialog = output<void>();
  frequentFlyerSaved = output<{ airline: string; flyerNumber: string }>();

  readonly isEditMode = computed(
    () => !!this.initialAirline() || !!this.initialFlyerNumber(),
  );

  readonly airlineOptions = computed<SelectOption[]>(() => {
    const airlines = this.frequentFlyerAirlines();
    if (airlines && airlines.length > 0) {
      return airlines.map(airline => ({
        label: airline.code ? `${airline.name} (${airline.code})` : airline.name,
        value: airline.id.toString()
      }));
    }
    return [];
  });

  frequentFlyerForm: FormGroup = this.fb.group({
    airline: [null, [Validators.required]],
    flyerNumber: [null, [Validators.required]]
  });

  constructor() {
    effect(() => {
      this.frequentFlyerForm.patchValue({
        airline: this.initialAirline() || null,
        flyerNumber: this.initialFlyerNumber() || null,
      });
    });
  }

  onSaveFrequentFlyer() {
    if (this.frequentFlyerForm.valid) {
      this.frequentFlyerSaved.emit(this.frequentFlyerForm.value);
      this.closeDialog.emit();
    }
  }

  onCancel() {
    this.closeDialog.emit();
  }
}
