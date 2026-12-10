import {
  Component,
  ChangeDetectionStrategy,
  ViewChild,
  input,
  inject,
  computed,
  effect,
  DestroyRef,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';

import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import {
  ApprovalWalletCardComponent,
  BookingFareCardComponent,
  BookingRulesCardComponent,
  BudgetPaymentCardComponent,
} from '../../../../components';
import { AddTravelPolicyStateService } from '../../../../add-travel-policy-state.service';
import { PolicyCatalogStore } from '../../../../../services/state';
import {
  applyPolicyFormEnabledState,
  setupPolicyFormEnabledSync,
  type FlightSharedTabFormValue,
} from '../../../../../services/utils';

export type FlightSharedScopeKey = 'domestic' | 'international';

interface AirportRowInitial {
  airport_code: string;
}

@Component({
  selector: 'app-flight-policy-shared-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    ToggleInputComponent,
    InputTextComponent,
    SelectInputComponent,
    BookingFareCardComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
  ],
  templateUrl: './flight-policy-shared-form.component.html',
  styleUrl: './flight-policy-shared-form.component.css',
})
export class FlightPolicySharedFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogStore = inject(PolicyCatalogStore);
  protected readonly state = inject(AddTravelPolicyStateService);

  readonly scopeKey = input.required<FlightSharedScopeKey>();

  protected readonly scopePreset = computed(() => this.state.getFlightScopePreset(this.scopeKey()));

  readonly airportOptions = computed(() =>
    this.catalogStore.airports().map((airport) => ({
      value: airport.iata_code?.toUpperCase() ?? '',
      label: `${airport.iata_code} – ${airport.name}`,
    })),
  );

  private readonly knownIataCodes = computed(
    () => new Set(this.catalogStore.airports().map((airport) => airport.iata_code?.toUpperCase() ?? '')),
  );

  @ViewChild(BookingFareCardComponent) private bookingFareCard!: BookingFareCardComponent;
  @ViewChild(BookingRulesCardComponent) private bookingRulesCard!: BookingRulesCardComponent;
  @ViewChild(BudgetPaymentCardComponent) private budgetPaymentCard!: BudgetPaymentCardComponent;
  @ViewChild(ApprovalWalletCardComponent) private approvalWalletCard!: ApprovalWalletCardComponent;

  readonly airportDetailsForm: FormGroup;

  private patchedForServiceId: number | null = null;
  private cachedAirports: { airport_code: string }[] = [];

  constructor() {
    this.airportDetailsForm = this.fb.nonNullable.group({
      enabled: [true],
      airports: this.fb.array([this.buildAirportRow()]),
    });

    setupPolicyFormEnabledSync(this.airportDetailsForm, this.destroyRef);

    effect(() => {
      const service = this.state.getService('flight');
      const preset = this.scopePreset();
      const airports = preset?.airport_details ?? [];
      const serviceId = service?.id ?? null;

      const policyChanged = serviceId !== this.patchedForServiceId;
      if (!policyChanged && !airports.length) {
        return;
      }
      this.patchedForServiceId = serviceId;
      this.cachedAirports = airports;

      this.applyAirports(airports);

      if (airports.length > 0) {
        this.airportDetailsForm
          .get('enabled')
          ?.setValue(true, { emitEvent: false });
      }
      applyPolicyFormEnabledState(this.airportDetailsForm);
    });

    effect(() => {
      const codes = this.knownIataCodes();
      if (!codes.size || !this.cachedAirports.length) {
        return;
      }
      this.applyAirports(this.cachedAirports);
    });
  }

  get airports(): FormArray {
    return this.airportDetailsForm.get('airports') as FormArray;
  }

  addAirport(): void {
    this.airports.push(this.buildAirportRow());
  }

  removeAirport(index: number): void {
    if (this.airports.length > 1) {
      this.airports.removeAt(index);
    }
  }

  private buildAirportRow(initial?: AirportRowInitial): FormGroup {
    const code = (initial?.airport_code ?? '').toUpperCase();
    const group = this.fb.nonNullable.group({
      code: [code],
      name: [code],
    });
    this.wireAirportRowSync(group);
    return group;
  }

  private wireAirportRowSync(group: FormGroup): void {
    const codeCtrl = group.get('code');
    const nameCtrl = group.get('name');
    if (!codeCtrl || !nameCtrl) {
      return;
    }

    codeCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        const normalized = String(value ?? '').trim().toUpperCase();
        const matched = normalized && this.knownIataCodes().has(normalized) ? normalized : '';
        if (String(nameCtrl.value ?? '') !== matched) {
          nameCtrl.setValue(matched, { emitEvent: false });
        }
      });

    nameCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        const normalized = String(value ?? '').trim().toUpperCase();
        if (String(codeCtrl.value ?? '').trim().toUpperCase() !== normalized) {
          codeCtrl.setValue(normalized, { emitEvent: false });
        }
      });
  }

  private applyAirports(rows: { airport_code: string }[]): void {
    const targetLength = Math.max(rows.length, 1);

    while (this.airports.length > targetLength) {
      this.airports.removeAt(this.airports.length - 1, { emitEvent: false });
    }
    while (this.airports.length < targetLength) {
      this.airports.push(this.buildAirportRow(), { emitEvent: false });
    }

    const knownCodes = this.knownIataCodes();

    for (let i = 0; i < rows.length; i++) {
      const code = (rows[i].airport_code ?? '').trim().toUpperCase();
      const name = knownCodes.has(code) ? code : '';
      this.airports.at(i).patchValue(
        { code, name },
        { emitEvent: false },
      );
    }

    if (rows.length === 0) {
      this.airports.at(0).patchValue({ code: '', name: '' }, { emitEvent: false });
    }
  }

  getTabFormValue(): FlightSharedTabFormValue {
    return {
      airportDetails: this.airportDetailsForm.getRawValue() as FlightSharedTabFormValue['airportDetails'],
      bookingFare: this.bookingFareCard?.getFormValue() as unknown as FlightSharedTabFormValue['bookingFare'],
      bookingRules: this.bookingRulesCard?.getFormValue() as unknown as FlightSharedTabFormValue['bookingRules'],
      budgetPayment: this.budgetPaymentCard?.getFormValue() as unknown as FlightSharedTabFormValue['budgetPayment'],
      approvalWallet: this.approvalWalletCard?.getFormValue() as unknown as FlightSharedTabFormValue['approvalWallet'],
    };
  }
}
