import { Component, effect, input, output, inject, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, AbstractControl, ValidationErrors } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import { PolicyCatalogStore } from '../../../services/state';
import type {
  RestrictAirlinePayload,
  RestrictedAirlineRule,
} from '../../../services/models/policy-restrict';

function atLeastOneSelected(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  if (Array.isArray(v) && v.length > 0) return null;
  return { required: true };
}

@Component({
  selector: 'app-restrict-airlines-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    DialogComponent,
    CustomBtnComponent,
    SelectInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './restrict-airlines-dialog.component.html',
  styleUrl: './restrict-airlines-dialog.component.css',
})
export class RestrictAirlinesDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly policyCatalogStore = inject(PolicyCatalogStore);

  open = input<boolean>(false);
  existing = input<RestrictedAirlineRule | null>(null);

  closeDialog = output<void>();
  save = output<RestrictAirlinePayload>();

  readonly airlines = this.policyCatalogStore.airlines;

  readonly airlineOptions = computed(() =>
    this.airlines().map((airline) => ({
      value: airline.id,
      label: airline.name,
    })),
  );

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      airline_ids: [[], atLeastOneSelected],
      reason: [''],
    });

    effect(() => {
      if (!this.open()) {
        return;
      }
      const rule = this.existing();
      if (!rule) {
        this.form.reset({ airline_ids: [], reason: '' });
        return;
      }
      this.form.patchValue({
        airline_ids: rule.airline_ids,
        reason: rule.reason ?? '',
      });
    });
  }

  onClose(): void {
    this.form.reset({ airline_ids: [], reason: '' });
    this.closeDialog.emit();
  }

  onSubmit(): void {
    if (this.form.valid) {
      const value = this.form.getRawValue();
      this.save.emit({
        airline_ids: Array.isArray(value.airline_ids) ? value.airline_ids : [],
        reason: value.reason ?? '',
      });
      this.onClose();
    }
  }
}
