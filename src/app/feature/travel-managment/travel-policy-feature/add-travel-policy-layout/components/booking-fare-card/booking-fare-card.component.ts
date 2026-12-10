import { Component, computed, DestroyRef, inject, input, effect } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';

import { PolicyMetadataStore } from '../../../services/state';
import { applyPolicyFormEnabledState, setupPolicyFormEnabledSync } from '../../../services/utils';

export type PolicyType = 'flight' | 'train' | 'car' | 'hotel' | 'cruise' | 'holiday' | 'visa' | 'esim' | 'excursion';

@Component({
  selector: 'app-booking-fare-card',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    ToggleInputComponent,
    SelectInputComponent,
  ],
  templateUrl: './booking-fare-card.component.html',
  styleUrl: './booking-fare-card.component.css',
})
export class BookingFareCardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly metadataStore = inject(PolicyMetadataStore);

  readonly policyType = input<PolicyType>('flight');
  readonly preset = input<unknown>(null);

  readonly fareCategoryOptions = this.metadataStore.fareCategorySelectOptions;
  readonly fareTypeOptions = this.metadataStore.fareTypeSelectOptions;
  readonly dataPlanOptions = this.metadataStore.dataPlanSelectOptions;
  readonly trainProviderOptions = this.metadataStore.trainBudgetBaseSelectOptions;
  readonly cruiseShipOptions = this.metadataStore.cruiseCabinClassSelectOptions;
  readonly destinationOptions = this.metadataStore.policyLocatableSelectOptions;

  readonly fareClassOptionsByType = computed(() =>
    this.metadataStore.selectOptionsForPolicyType(this.policyType()),
  );

  readonly form: FormGroup = this.fb.nonNullable.group({
    enabled: [true],
    fare_class: [''],
    fare_categories: [[] as (string | number)[]],
    fare_type: [''],
    preferred_train_providers: [[] as (string | number)[]],
    preferred_cruise_ships: [[] as (string | number)[]],
    preferred_destinations: [[] as (string | number)[]],
    data_plan: [''],
  });

  constructor() {
    setupPolicyFormEnabledSync(this.form, this.destroyRef);
  }

  private readonly patchOnPreset = effect(() => {
    const block = this.preset();
    if (!block || typeof block !== 'object') {
      return;
    }

    const data = block as Record<string, unknown>;
    const fareCategories = data['fare_categories'] ?? data['fare_category'];
    const preferredShips = data['preferred_cruise_ships'];
    const packageType = data['package_type'];
    const preferredDestinations = data['preferred_destinations'];
    const visaPreferred = data['visa_preferred_destinations'];
    const trainProvidersRaw =
      data['preferred_train_providers'] ?? data['train_preferred_providers'];
    let destinations: (string | number)[] = [];
    let trainProviders: (string | number)[] = [];

    if (Array.isArray(preferredDestinations)) {
      destinations = preferredDestinations.map(String);
    } else if (Array.isArray(visaPreferred)) {
      destinations = visaPreferred.map((item) =>
        typeof item === 'object' && item && 'destination' in item
          ? String((item as { destination: string }).destination)
          : String(item),
      );
    }

    if (Array.isArray(trainProvidersRaw)) {
      trainProviders = trainProvidersRaw.map((item) => {
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          return String(obj['provider'] ?? obj['name'] ?? obj['code'] ?? obj['id'] ?? '');
        }
        return String(item);
      });
    }

    this.form.patchValue({
      enabled: true,
      fare_class: String(
        data['coverage_type'] ?? data['visa_type'] ?? packageType ?? data['fare_class'] ?? '',
      ),
      fare_categories: Array.isArray(fareCategories) ? fareCategories : [],
      fare_type: data['fare_type'] ?? '',
      preferred_train_providers: trainProviders,
      preferred_cruise_ships: Array.isArray(preferredShips) ? preferredShips : [],
      preferred_destinations: destinations,
      data_plan: String(data['data_plan'] ?? ''),
    });
    applyPolicyFormEnabledState(this.form);
  });

  get isTrain(): boolean {
    return this.policyType() === 'train';
  }

  get isCruise(): boolean {
    return this.policyType() === 'cruise';
  }

  get isHoliday(): boolean {
    return this.policyType() === 'holiday';
  }

  get isVisa(): boolean {
    return this.policyType() === 'visa';
  }

  get isEsim(): boolean {
    return this.policyType() === 'esim';
  }

  get isExcursion(): boolean {
    return this.policyType() === 'excursion';
  }

  get fareClassDescKey(): string {
    const type = this.policyType();
    if (type === 'train') return 'ADD_TRAVEL_POLICY_LAYOUT.TRAIN.FARE_CLASS_DESC';
    if (type === 'cruise') return 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.FARE_CLASS_DESC';
    if (type === 'holiday') return 'ADD_TRAVEL_POLICY_LAYOUT.HOLIDAY.PACKAGE_TYPE_DESC';
    if (type === 'visa') return 'ADD_TRAVEL_POLICY_LAYOUT.VISA.SELECT_VISA_TYPE';
    if (type === 'esim') return 'ADD_TRAVEL_POLICY_LAYOUT.ESIM.COVERAGE_TYPE_DESC';
    if (type === 'excursion') return 'ADD_TRAVEL_POLICY_LAYOUT.EXCURSION.EXCURSION_TYPE_DESC';
    return 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.FARE_CLASS_DESC';
  }

  get firstFieldTitleKey(): string {
    const type = this.policyType();
    if (type === 'holiday') return 'ADD_TRAVEL_POLICY_LAYOUT.HOLIDAY.PACKAGE_TYPE';
    if (type === 'visa') return 'ADD_TRAVEL_POLICY_LAYOUT.VISA.VISA_TYPE';
    if (type === 'esim') return 'ADD_TRAVEL_POLICY_LAYOUT.ESIM.COVERAGE_TYPE';
    if (type === 'excursion') return 'ADD_TRAVEL_POLICY_LAYOUT.EXCURSION.EXCURSION_TYPE';
    return 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.FARE_CLASS';
  }

  get firstFieldPlaceholderKey(): string {
    const type = this.policyType();
    if (type === 'holiday') return 'ADD_TRAVEL_POLICY_LAYOUT.HOLIDAY.SELECT_PACKAGE_TYPE';
    if (type === 'visa') return 'ADD_TRAVEL_POLICY_LAYOUT.VISA.SELECT_VISA_TYPE';
    if (type === 'esim') return 'ADD_TRAVEL_POLICY_LAYOUT.ESIM.SELECT_COVERAGE_TYPE';
    return 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.SELECT_CLASS';
  }

  get fareTypePlaceholderKey(): string {
    const type = this.policyType();
    if (type === 'cruise') return 'ADD_TRAVEL_POLICY_LAYOUT.CRUISE.SELECT_FARE_TYPE';
    if (type === 'holiday') return 'ADD_TRAVEL_POLICY_LAYOUT.HOLIDAY.SELECT_FARE_TYPE';
    return 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.ALL_FARE';
  }

  getFormValue(): Record<string, unknown> {
    return this.form.getRawValue();
  }
}
