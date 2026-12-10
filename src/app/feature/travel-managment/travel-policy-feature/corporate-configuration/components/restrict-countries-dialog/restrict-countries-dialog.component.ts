import { Component, effect, input, output, inject, computed } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import { PolicyCatalogStore } from '../../../services/state';
import type { RestrictionType } from '../../../services/models/policy-catalog';
import type {
  RestrictCountryPayload,
  RestrictedCountryRule,
} from '../../../services/models/policy-restrict';

function atLeastOneSelected(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  if (Array.isArray(v) && v.length > 0) return null;
  return { required: true };
}

@Component({
  selector: 'app-restrict-countries-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    DialogComponent,
    CustomBtnComponent,
    SelectInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './restrict-countries-dialog.component.html',
  styleUrl: './restrict-countries-dialog.component.css',
})
export class RestrictCountriesDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly policyCatalogStore = inject(PolicyCatalogStore);

  open = input<boolean>(false);
  existing = input<RestrictedCountryRule | null>(null);

  closeDialog = output<void>();
  save = output<RestrictCountryPayload>();

  readonly countries = this.policyCatalogStore.countries;

  readonly countryOptions = computed(() =>
    this.countries().map((country) => ({
      value: country.id,
      label: country.name,
    })),
  );

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      restrictionType: ['block_all_travel' as RestrictionType, Validators.required],
      country: [[], atLeastOneSelected],
      remark: [''],
    });

    effect(() => {
      if (!this.open()) {
        return;
      }
      const rule = this.existing();
      if (!rule) {
        this.form.reset({ restrictionType: 'block_all_travel', country: [], remark: '' });
        return;
      }
      this.form.patchValue({
        restrictionType: rule.restriction_type as RestrictionType,
        country: rule.country_ids,
        remark: rule.remark ?? '',
      });
    });
  }

  onClose(): void {
    this.form.reset({ restrictionType: 'block_all_travel', country: [], remark: '' });
    this.closeDialog.emit();
  }

  onSave(): void {
    if (this.form.valid) {
      const value = this.form.getRawValue();
      this.save.emit({
        restriction_type: value.restrictionType,
        country_ids: Array.isArray(value.country) ? value.country : [],
        remark: value.remark ?? '',
      });
      this.onClose();
    }
  }
}
