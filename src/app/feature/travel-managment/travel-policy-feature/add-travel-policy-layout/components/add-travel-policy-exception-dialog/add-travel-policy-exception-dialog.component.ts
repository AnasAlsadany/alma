import { Component, input, output, inject, effect, computed, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { PolicyCatalogStore } from '../../../services/state';
import { citiesForCountry, parseCatalogCountryId } from '../../../services/utils';

export interface TravelPolicyExceptionPayload {
  country_id?: number;
  city_id?: number;
  country?: string;
  city?: string;
  budget: number;
  budget_unit?: string;
}

export type ExceptionPolicyType = 'hotel' | 'train' | 'cruise' | 'holiday' | 'esim' | 'excursion';

@Component({
  selector: 'app-add-travel-policy-exception-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    DialogComponent,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './add-travel-policy-exception-dialog.component.html',
  styleUrl: './add-travel-policy-exception-dialog.component.css',
})
export class AddTravelPolicyExceptionDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogStore = inject(PolicyCatalogStore);

  open = input<boolean>(false);
  policyType = input<ExceptionPolicyType>('hotel');
  exceptionToEdit = input<TravelPolicyExceptionPayload | null>(null);

  closeDialog = output<void>();
  save = output<TravelPolicyExceptionPayload>();

  private readonly selectedCountryId = signal<number | null>(null);

  readonly isHotelCatalogMode = computed(
    () =>
      this.policyType() === 'hotel' ||
      this.policyType() === 'cruise' ||
      this.policyType() === 'holiday' ||
      this.policyType() === 'esim' ||
      this.policyType() === 'excursion',
  );

  readonly titleKey = computed(() => {
    const type = this.policyType();
    return `ADD_TRAVEL_POLICY_LAYOUT.${type.toUpperCase()}.ADD_${type.toUpperCase()}_EXCEPTION`;
  });

  readonly budgetLabelKey = computed(() => {
    const type = this.policyType();
    return type === 'hotel' || type === 'holiday'
      ? 'ADD_TRAVEL_POLICY_LAYOUT.HOTEL.BUDGET_PER_ROOM_PER_NIGHT'
      : `ADD_TRAVEL_POLICY_LAYOUT.${type.toUpperCase()}.BUDGET_LABEL`;
  });

  readonly submitBtnKey = computed(() => {
    const type = this.policyType();
    return type === 'hotel' || type === 'holiday'
      ? 'ADD_TRAVEL_POLICY_LAYOUT.HOTEL.ADD_EXCEPTION_BTN'
      : `ADD_TRAVEL_POLICY_LAYOUT.${type.toUpperCase()}.ADD_EXCEPTION`;
  });

  readonly countryOptions = computed(() => {
    if (this.isHotelCatalogMode()) {
      return this.catalogStore.countries().map((country) => ({
        value: country.id,
        label: country.name,
      }));
    }

    return this.catalogStore.countries().map((country) => ({
      value: country.iso_alpha_2,
      label: country.name,
    }));
  });

  readonly cityOptions = computed(() => {
    const countryId = this.selectedCountryId();
    this.catalogStore.cities();

    return citiesForCountry(this.catalogStore.cities(), countryId).map((city) => ({
      value: city.id,
      label: city.name,
    }));
  });

  form: FormGroup;

  constructor() {
    this.form = this.fb.nonNullable.group({
      country: ['', Validators.required],
      city: ['', Validators.required],
      budget: [0, [Validators.required, Validators.min(0)]],
    });

    this.form
      .get('country')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.selectedCountryId.set(parseCatalogCountryId(value)));

    effect(() => {
      if (!this.open()) {
        return;
      }

      const data = this.exceptionToEdit();
      if (!data) {
        this.resetForm();
        return;
      }

      if (this.isHotelCatalogMode()) {
        this.form.patchValue({
          country: data.country_id ?? '',
          city: data.city_id ?? '',
          budget: data.budget,
        });
        this.selectedCountryId.set(parseCatalogCountryId(data.country_id));
        return;
      }

      this.form.patchValue({
        country: data.country ?? '',
        city: data.city ?? '',
        budget: data.budget,
      });
    });
  }

  onCountryChange(): void {
    if (!this.isHotelCatalogMode()) {
      return;
    }

    this.selectedCountryId.set(parseCatalogCountryId(this.form.get('country')?.value));
    this.form.patchValue({ city: '' });
  }

  onClose(): void {
    this.resetForm();
    this.closeDialog.emit();
  }

  onSubmit(): void {
    if (!this.form.valid) {
      return;
    }

    const value = this.form.getRawValue();

    if (this.isHotelCatalogMode()) {
      this.save.emit({
        country_id: Number(value.country),
        city_id: Number(value.city),
        budget: Number(value.budget) ?? 0,
        budget_unit: 'fixed_amount',
      });
    } else {
      this.save.emit({
        country: value.country ?? '',
        city: value.city ?? '',
        budget: Number(value.budget) ?? 0,
      });
    }

    this.onClose();
  }

  private resetForm(): void {
    this.selectedCountryId.set(null);
    this.form.reset({
      country: '',
      city: '',
      budget: 0,
    });
  }
}
