import { Component, inject, ViewChild, computed, effect, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import {
  AddTravelPolicyExceptionDialogComponent,
  ApprovalWalletCardComponent,
  BookingFareCardComponent,
  BookingRulesCardComponent,
  BudgetPaymentCardComponent,
  SectorsPolicyCardComponent,
  type TravelPolicyExceptionPayload,
} from '../../components';
import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import { PolicyEligibilityService } from '../../../services/api/policy-eligibility.service';
import {
  PolicyCatalogStore,
  PolicyMetadataStore,
  TravelPolicyFacade,
} from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildUpdateExcursionPolicyPayload,
  gradeEligibilityLabels,
  gradeIdsFromEligibilityLabels,
  mapExcursionApprovalPreset,
  mapExcursionBookingFarePreset,
  mapExcursionBookingRulesPreset,
  mapExcursionBudgetPreset,
  mapExcursionLtaToSectorsPreset,
  mapPolicyServiceExceptionsFromApi,
  mapPolicyServiceExceptionsToFormValues,
  normalizeExcursionTravelPolicyService,
  cityNameById,
  countryNameById,
  type ExcursionApprovalFormValue,
  type ExcursionBookingFareFormValue,
  type ExcursionBookingRulesFormValue,
  type ExcursionBudgetFormValue,
  type ExcursionSectorsFormValue,
} from '../../../services/utils';

interface SelectOption {
  value: number;
  label: string;
}

@Component({
  selector: 'app-excursion-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    SelectInputComponent,
    BookingFareCardComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
    AddTravelPolicyExceptionDialogComponent,
    SectorsPolicyCardComponent,
  ],
  templateUrl: './excursion-travel-policy.component.html',
  styleUrl: './excursion-travel-policy.component.css',
})
export class ExcursionTravelPolicyComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly eligibilityApi = inject(PolicyEligibilityService);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly catalogStore = inject(PolicyCatalogStore);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);

  @ViewChild(BookingFareCardComponent) bookingFareCard!: BookingFareCardComponent;
  @ViewChild(BookingRulesCardComponent) bookingRulesCard!: BookingRulesCardComponent;
  @ViewChild(BudgetPaymentCardComponent) budgetPaymentCard!: BudgetPaymentCardComponent;
  @ViewChild(ApprovalWalletCardComponent) approvalWalletCard!: ApprovalWalletCardComponent;
  @ViewChild(SectorsPolicyCardComponent) sectorsPolicyCard?: SectorsPolicyCardComponent;

  readonly saving = this.travelPolicyFacade.saving;

  readonly exceptionDialogOpen = signal(false);
  readonly editingIndex = signal<number | null>(null);
  readonly exceptions = signal<TravelPolicyExceptionPayload[]>([]);

  gradeOptions: SelectOption[] = [];
  private grades: { id: number; name?: string }[] = [];

  readonly excursionService = computed(() => this.state.getService('excursion'));

  readonly excursionData = computed(() => {
    if (this.travelPolicyFacade.loadingDetail()) {
      return null;
    }
    return normalizeExcursionTravelPolicyService(this.excursionService());
  });

  readonly bookingFarePreset = computed(() => mapExcursionBookingFarePreset(this.excursionData()));
  readonly bookingRulesPreset = computed(() => mapExcursionBookingRulesPreset(this.excursionData()));
  readonly budgetPreset = computed(() => mapExcursionBudgetPreset(this.excursionData()));
  readonly approvalPreset = computed(() => mapExcursionApprovalPreset(this.excursionData()));
  readonly sectorsPreset = computed(() => mapExcursionLtaToSectorsPreset(this.excursionData()));

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      employeeEligibility: [[] as number[]],
    });

    this.loadGradeOptions();

    effect(() => {
      const data = this.excursionData();
      if (!data) {
        this.exceptions.set([]);
        return;
      }

      this.exceptions.set(
        mapPolicyServiceExceptionsFromApi({ exceptions: data.exceptions }),
      );

      if (this.gradeOptions.length) {
        this.form.patchValue({
          employeeEligibility: gradeIdsFromEligibilityLabels(
            data.employee_eligibility,
            this.grades,
          ),
        });
      }
    });
  }

  onAddException(): void {
    this.editingIndex.set(null);
    this.exceptionDialogOpen.set(true);
  }

  onExceptionDialogClose(): void {
    this.exceptionDialogOpen.set(false);
    this.editingIndex.set(null);
  }

  onExceptionSave(payload: TravelPolicyExceptionPayload): void {
    const idx = this.editingIndex();
    if (idx !== null) {
      this.exceptions.update((list) => list.map((item, i) => (i === idx ? payload : item)));
    } else {
      this.exceptions.set([payload]);
    }
    this.exceptionDialogOpen.set(false);
    this.editingIndex.set(null);
  }

  removeException(index: number): void {
    this.exceptions.update((list) => list.filter((_, i) => i !== index));
  }

  editException(index: number): void {
    this.editingIndex.set(index);
    this.exceptionDialogOpen.set(true);
  }

  getExceptionToEdit(): TravelPolicyExceptionPayload | null {
    const idx = this.editingIndex();
    if (idx === null) {
      return null;
    }
    return this.exceptions()[idx] ?? null;
  }

  getCountryLabel(countryId: number | undefined): string {
    if (!countryId) {
      return '';
    }
    return countryNameById(this.catalogStore.countries(), countryId);
  }

  getCityLabel(cityId: number | undefined): string {
    if (!cityId) {
      return '';
    }
    return cityNameById(this.catalogStore.cities(), cityId);
  }

  onCancel(): void {
    this.policyRouter.goToList();
  }

  onSave(): void {
    const policyId = this.state.policyId();
    if (!policyId) {
      return;
    }

    this.travelPolicyFacade.clearError();

    const employeeEligibility = gradeEligibilityLabels(
      this.form.getRawValue().employeeEligibility ?? [],
      this.grades,
    );

    const payload = buildUpdateExcursionPolicyPayload(
      policyId,
      employeeEligibility,
      (this.bookingFareCard?.getFormValue() ?? null) as unknown as ExcursionBookingFareFormValue | null,
      (this.bookingRulesCard?.getFormValue() ?? null) as unknown as ExcursionBookingRulesFormValue | null,
      (this.budgetPaymentCard?.getFormValue() ?? null) as unknown as ExcursionBudgetFormValue | null,
      (this.approvalWalletCard?.getFormValue() ?? null) as unknown as ExcursionApprovalFormValue | null,
      (this.sectorsPolicyCard?.getFormValue() ?? null) as unknown as ExcursionSectorsFormValue | null,
      mapPolicyServiceExceptionsToFormValues(this.exceptions()),
      this.metadataStore.metadata()?.budget_units ?? [],
    );

    this.travelPolicyFacade
      .updateExcursionPolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('excursion');
          this.policyRouter.goToList();
          return;
        }

        this.state.setPolicyId(data.id);
      });
  }

  private loadGradeOptions(): void {
    this.eligibilityApi
      .getGrades()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((grades) => {
        this.grades = grades;
        this.gradeOptions = grades.map((grade) => ({
          value: grade.id,
          label: grade.name ?? String(grade.id),
        }));

        const data = this.excursionData();
        if (data?.employee_eligibility?.length) {
          this.form.patchValue({
            employeeEligibility: gradeIdsFromEligibilityLabels(
              data.employee_eligibility,
              grades,
            ),
          });
        }
      });
  }
}
