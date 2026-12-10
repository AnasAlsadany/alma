import { Component, DestroyRef, inject, input, effect } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';

import type { SectorsPolicyFormValue } from '../../../services/models/travel-policy-lta-metadata.model';
import { PolicyMetadataStore } from '../../../services/state';
import { applyPolicyFormEnabledState, setupPolicyFormEnabledSync } from '../../../services/utils';

@Component({
  selector: 'app-sectors-policy-card',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    ToggleInputComponent,
    SelectInputComponent,
  ],
  templateUrl: './sectors-policy-card.component.html',
  styleUrl: './sectors-policy-card.component.css',
})
export class SectorsPolicyCardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly metadataStore = inject(PolicyMetadataStore);

  readonly preset = input<SectorsPolicyFormValue | Record<string, unknown> | null>(null);

  readonly ltaSectorsAllowedOptions = this.metadataStore.ltaSectorsAllowedSelectOptions;
  readonly ltaPeriodOptions = this.metadataStore.ltaPeriodSelectOptions;

  readonly form: FormGroup = this.fb.nonNullable.group({
    enabled: [true],
    lta_sectors_allowed: [''],
    lta_period: [''],
  });

  constructor() {
    setupPolicyFormEnabledSync(this.form, this.destroyRef);
  }

  private readonly patchOnPreset = effect(() => {
    const value = this.preset();
    if (!value || typeof value !== 'object') {
      return;
    }

    const data = value as Record<string, unknown>;
    this.form.patchValue({
      enabled: true,
      lta_period: String(data['lta_period'] ?? data['frequency'] ?? ''),
      lta_sectors_allowed: String(
        data['lta_sectors_allowed'] ?? data['number_of_sectors'] ?? '',
      ),
    });
    applyPolicyFormEnabledState(this.form);
  });

  private readonly defaultSectorValues = effect(() => {
    const sectors = this.ltaSectorsAllowedOptions();
    const periods = this.ltaPeriodOptions();
    const patch: { lta_sectors_allowed?: string; lta_period?: string } = {};

    if (!this.form.get('lta_sectors_allowed')?.value && sectors.length > 0) {
      patch.lta_sectors_allowed = String(sectors[0].value);
    }
    if (!this.form.get('lta_period')?.value && periods.length > 0) {
      patch.lta_period = String(periods[0].value);
    }

    if (Object.keys(patch).length > 0) {
      this.form.patchValue(patch);
      applyPolicyFormEnabledState(this.form);
    }
  });

  getFormValue(): SectorsPolicyFormValue {
    return this.form.getRawValue() as SectorsPolicyFormValue;
  }
}
