import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  DestroyRef,
  signal,
  inject,
  ViewChild,
  computed,
  effect,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  RadioInputComponent,
  type RadioOption,
} from 'shared/components/inputs/radio-input/radio-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { TabsComponent } from 'src/app/feature/booking-trip/shared/ui/tabs/tabs.component';

import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import { PolicyExceptionFormComponent } from '../../components';
import {
  FlightPolicyDistanceFormComponent,
  FlightPolicySharedFormComponent,
} from './components';
import { PolicyMetadataStore, TravelPolicyFacade } from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildCreateFlightPolicyPayload,
  buildUpdateFlightPolicyPayload,
  buildFlightServiceData,
  type FlightScopeGroup,
} from '../../../services/utils/mapper';

const TAB_SHORTHAUL = 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.SHORTHAUL';
const TAB_LONGHAUL = 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.LONGHAUL';
const TAB_EXCEPTION = 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.EXCEPTION';
const TAB_DOMESTIC = 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.DOMESTIC';
const TAB_INTERNATIONAL = 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.INTERNATIONAL';

const HAUL_TABS = [TAB_SHORTHAUL, TAB_LONGHAUL, TAB_EXCEPTION] as const;
const GEO_TABS = [TAB_DOMESTIC, TAB_INTERNATIONAL, TAB_EXCEPTION] as const;

@Component({
  selector: 'app-flight-travel-policy-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    RadioInputComponent,
    SelectInputComponent,
    TabsComponent,
    FlightPolicyDistanceFormComponent,
    FlightPolicySharedFormComponent,
    PolicyExceptionFormComponent,
  ],
  templateUrl: './flight-travel-policy-form.component.html',
  styleUrl: './flight-travel-policy-form.component.css',
})
export class FlightTravelPolicyFormComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);
  protected readonly travelPolicyFacade = inject(TravelPolicyFacade);

  readonly tabShortHaul = TAB_SHORTHAUL;
  readonly tabLongHaul = TAB_LONGHAUL;
  readonly tabException = TAB_EXCEPTION;
  readonly tabDomestic = TAB_DOMESTIC;
  readonly tabInternational = TAB_INTERNATIONAL;

  readonly scopeGroup = signal<FlightScopeGroup>('haul');

  readonly activeTab = signal<string>(TAB_SHORTHAUL);

  readonly visibleTabKeys = computed(() =>
    this.scopeGroup() === 'haul' ? [...HAUL_TABS] : [...GEO_TABS],
  );

  readonly isHaulScopeGroup = computed(() => this.scopeGroup() === 'haul');

  readonly scopeGroupOptions: RadioOption[] = [
    { label: 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.SCOPE_GROUP_HAUL', value: 'haul' },
    { label: 'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.SCOPE_GROUP_GEO', value: 'geo' },
  ];

  @ViewChild('shortHaulForm') private shortHaulForm?: FlightPolicyDistanceFormComponent;
  @ViewChild('longHaulForm') private longHaulForm?: FlightPolicyDistanceFormComponent;
  @ViewChild('domesticForm') private domesticForm?: FlightPolicySharedFormComponent;
  @ViewChild('internationalForm') private internationalForm?: FlightPolicySharedFormComponent;
  @ViewChild('exceptionForm') private exceptionForm?: PolicyExceptionFormComponent;

  protected readonly exceptionPreset = computed(() =>
    this.state.getFlightExceptionPreset(),
  );

  readonly headerForm: FormGroup;

  private static readonly LTA_BUSINESS_TYPE_OPTION = { value: 'lta', label: 'LTA' };

  private readonly travelBusinessTypeOptions = [
    { value: 'business', label: 'Business' },
    { value: 'guest', label: 'Guest' },
  ];

  readonly businessTypeOptions = computed(() =>
    this.state.isLTA() ? [FlightTravelPolicyFormComponent.LTA_BUSINESS_TYPE_OPTION] : this.travelBusinessTypeOptions,
  );

  private static businessTypeRequired(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value == null || value === '') {
      return { required: true };
    }
    if (Array.isArray(value) && value.length === 0) {
      return { required: true };
    }
    return null;
  }

  constructor() {
    this.headerForm = this.fb.nonNullable.group({
      name: ['', Validators.required],
      business_type: ['', FlightTravelPolicyFormComponent.businessTypeRequired],
    });

    effect(() => {
      const detail = this.state.policyDetail();
      if (!detail) {
        return;
      }

      this.headerForm.patchValue({
        name: detail.name,
        business_type: this.state.isLTA()
          ? 'lta'
          : detail.business_types?.[0] ?? '',
      });

      const hasHaul = this.state.hasFlightHaulScope();
      const hasGeo = this.state.hasFlightGeoScope();

      if (hasGeo && !hasHaul) {
        this.setScopeGroup('geo', false);
      } else if (hasHaul) {
        this.setScopeGroup('haul', false);
      }

      if (this.state.hasFlightExceptions() && !hasHaul && !hasGeo) {
        this.activeTab.set(TAB_EXCEPTION);
      }
    });

    effect(() => {
      const id = this.state.policyId();
      if (id) {
        this.travelPolicyFacade.setPolicyId(id);
      }
    });

    effect(() => {
      const businessTypeControl = this.headerForm.get('business_type');
      if (!businessTypeControl) {
        return;
      }

      if (this.state.isLTA()) {
        businessTypeControl.setValue('lta', { emitEvent: false });
        businessTypeControl.disable({ emitEvent: false });
        return;
      }

      businessTypeControl.enable({ emitEvent: false });

      const value = businessTypeControl.value;
      if (value === 'lta' || (Array.isArray(value) && value.includes('lta'))) {
        businessTypeControl.setValue('', { emitEvent: false });
      }
    });
  }



  onScopeGroupChange(value: string | number): void {
    if (value === 'haul' || value === 'geo') {
      this.setScopeGroup(value);
    }
  }

  setScopeGroup(group: FlightScopeGroup, resetTab = true): void {
    const groupChanged = this.scopeGroup() !== group;
    if (groupChanged) {
      this.scopeGroup.set(group);
    }

    const tabs = group === 'haul' ? HAUL_TABS : GEO_TABS;
    const activeTab = this.activeTab();
    const activeTabInGroup = (tabs as readonly string[]).includes(activeTab);

    if (resetTab || !activeTabInGroup) {
      this.activeTab.set(group === 'haul' ? TAB_SHORTHAUL : TAB_DOMESTIC);
    }
  }

  onCancel(): void {
    this.policyRouter.goToList();
  }

  isHeaderFieldInvalid(fieldName: string): boolean {
    const field = this.headerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSave(): void {
    if (this.headerForm.invalid) {
      this.headerForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.travelPolicyFacade.clearError();

    const header = this.headerForm.getRawValue();
    const scopeGroup = this.scopeGroup();

    const serviceData = buildFlightServiceData({
      scopeGroup,
      budgetUnits: this.metadataStore.metadata()?.budget_units ?? [],
      short_haul:
        scopeGroup === 'haul' ? (this.shortHaulForm?.getTabFormValue() ?? null) : null,
      long_haul:
        scopeGroup === 'haul' ? (this.longHaulForm?.getTabFormValue() ?? null) : null,
      domestic: scopeGroup === 'geo' ? (this.domesticForm?.getTabFormValue() ?? null) : null,
      international:
        scopeGroup === 'geo' ? (this.internationalForm?.getTabFormValue() ?? null) : null,
      exceptions: this.exceptionForm?.getFormValue() ?? null,
    });

    const existingId = this.state.policyId() ?? this.travelPolicyFacade.policyId();
    const shouldUpdate = existingId != null;

    const request$ = shouldUpdate
      ? this.travelPolicyFacade.updateFlightPolicy(
          existingId,
          buildUpdateFlightPolicyPayload(existingId, header, serviceData),
        )
      : this.travelPolicyFacade.createFlightPolicy(
          buildCreateFlightPolicyPayload(header, serviceData),
        );

    request$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.travelPolicyFacade.setPolicyId(data.id);
          this.state.lockNavPath('flights');
          if (this.state.isLTA()) {
            this.policyRouter.goToEditLta(String(data.id), 'hotels');
          } else {
            this.policyRouter.goToEditTravel(String(data.id), 'hotels');
          }
          return;
        }

        this.state.setPolicyId(data.id);
      });
  }
}
