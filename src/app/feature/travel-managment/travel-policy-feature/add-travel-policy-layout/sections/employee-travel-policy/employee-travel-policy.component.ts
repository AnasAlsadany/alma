import { Component, DestroyRef, inject, effect, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import {
  RadioInputComponent,
  type RadioOption,
} from 'shared/components/inputs/radio-input/radio-input.component';
import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import { PolicyEligibilityService } from '../../../services/api/policy-eligibility.service';
import { TravelPolicyFacade } from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import type {
  EligibleEmployeeApi,
  GradeApi,
  SavePolicyEligibilityPayload,
} from '../../../services/models/policy-eligibility-api.model';
import {
  eligibilityEntityId,
  employeeDisplayName,
  isGradeEligibility,
  splitEligibilitiesFromPolicy,
  type EligibilitySelectionMode,
} from '../../../services/utils';

interface SelectOption {
  value: number;
  label: string;
}

@Component({
  selector: 'app-employee-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    SelectInputComponent,
    RadioInputComponent,
  ],
  templateUrl: './employee-travel-policy.component.html',
  styleUrl: './employee-travel-policy.component.css',
})
export class EmployeeTravelPolicyComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly eligibilityApi = inject(PolicyEligibilityService);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);

  readonly saving = this.travelPolicyFacade.saving;

  private readonly lookupEmployeeOptions = signal<SelectOption[]>([]);
  private readonly lookupGradeOptions = signal<SelectOption[]>([]);

  readonly employeeOptions = computed<SelectOption[]>(() =>
    this.withSavedEligibilities(this.lookupEmployeeOptions(), false),
  );
  readonly gradeOptions = computed<SelectOption[]>(() =>
    this.withSavedEligibilities(this.lookupGradeOptions(), true),
  );

  readonly eligibilityModeOptions: RadioOption[] = [
    {
      value: 'employees',
      label: 'ADD_TRAVEL_POLICY_LAYOUT.EMPLOYEE.EMPLOYEE_ELIGIBILITY',
    },
    {
      value: 'grades',
      label: 'ADD_TRAVEL_POLICY_LAYOUT.EMPLOYEE.GRADES_DESIGNATION',
    },
  ];

  readonly form: FormGroup = this.fb.nonNullable.group({
    eligibilityMode: ['employees' as EligibilitySelectionMode],
    employeeIds: [[] as number[]],
    gradeIds: [[] as number[]],
  });

  constructor() {
    this.loadLookupOptions();

    effect(() => {
      const detail = this.state.policyDetail();
      if (!detail) {
        return;
      }

      const split = splitEligibilitiesFromPolicy(detail.eligibilities);
      this.form.patchValue({
        eligibilityMode: split.mode,
        employeeIds: split.employeeIds,
        gradeIds: split.gradeIds,
      });
    });
  }

  get selectionMode(): EligibilitySelectionMode {
    return this.form.get('eligibilityMode')?.value ?? 'employees';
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

    const raw = this.form.getRawValue();
    const payload =
      raw.eligibilityMode === 'grades'
        ? this.buildEligibilityPayload('grade', raw.gradeIds)
        : this.buildEligibilityPayload('employee', raw.employeeIds);

    if (!payload) {
      return;
    }

    this.travelPolicyFacade
      .savePolicyEligibilities(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((ok) => {
        if (!ok) {
          return;
        }

        this.travelPolicyFacade
          .loadPolicyDetail(policyId)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe();

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('employee');
          this.policyRouter.goToCreateTravelSection('insurance');
        }
      });
  }

  private loadLookupOptions(): void {
    this.eligibilityApi
      .getEligibleEmployees()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (employees) => {
          this.lookupEmployeeOptions.set(employees.map((employee) => this.mapEmployeeOption(employee)));
        },
        error: () => {
          this.lookupEmployeeOptions.set([]);
        },
      });

    this.eligibilityApi
      .getGrades()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (grades) => {
          this.lookupGradeOptions.set(grades.map((grade) => this.mapGradeOption(grade)));
        },
        error: () => {
          this.lookupGradeOptions.set([]);
        },
      });
  }

  private withSavedEligibilities(options: SelectOption[], grades: boolean): SelectOption[] {
    const knownIds = new Set(options.map((option) => option.value));
    const savedOptions = (this.state.policyDetail()?.eligibilities ?? [])
      .filter((item) => isGradeEligibility(item) === grades && !knownIds.has(eligibilityEntityId(item)))
      .map((item) => ({
        value: eligibilityEntityId(item),
        label: item.eligible_entity?.name || item.eligible_entity?.email || String(item.id),
      }));

    return [...savedOptions, ...options];
  }

  private mapEmployeeOption(employee: EligibleEmployeeApi): SelectOption {
    return {
      value: employee.id,
      label: employeeDisplayName(employee),
    };
  }

  private mapGradeOption(grade: GradeApi): SelectOption {
    return {
      value: grade.id,
      label: grade.name ?? String(grade.id),
    };
  }

  private buildEligibilityPayload(
    type: 'employee' | 'grade',
    ids: number[],
  ): SavePolicyEligibilityPayload | null {
    const eligibilities = ids
      .map((id) => Number(id))
      .filter((id) => id > 0)
      .map((id) => ({ type, id }));

    if (!eligibilities.length) {
      return null;
    }

    return { eligibilities };
  }
}
