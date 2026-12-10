import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ViewChild,
  inject,
  effect,
  input,
  computed,
  DestroyRef,
} from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';

import { AllowBudgetClassCardComponent } from '../allow-budget-class-card';
import { PolicyCatalogStore, PolicyMetadataStore } from '../../../services/state';
import {
  applyPolicyFormEnabledState,
  setupPolicyFormEnabledSync,
  type FlightExceptionFormPreset,
  type FlightExceptionTabFormValue,
  type NormalizedExceptionRoute,
} from '../../../services/utils';

@Component({
  selector: 'app-policy-exception-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    ToggleInputComponent,
    AllowBudgetClassCardComponent,
  ],
  templateUrl: './policy-exception-form.component.html',
  styleUrl: './policy-exception-form.component.css',
})
export class PolicyExceptionFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly catalogStore = inject(PolicyCatalogStore);
  private readonly metadataStore = inject(PolicyMetadataStore);

  readonly preset = input<FlightExceptionFormPreset | null>(null);

  readonly form: FormGroup;

  readonly airportOptions = computed(() =>
    this.catalogStore.airports().map((airport) => ({
      value: airport.id,
      label: `${airport.iata_code}, ${airport.name}`,
    })),
  );

  readonly tripOptions = this.metadataStore.routeTripTypeSelectOptions;

  protected readonly allowBudgetClassPreset = computed(
    () => this.preset()?.allowBudgetClass ?? null,
  );

  @ViewChild(AllowBudgetClassCardComponent)
  private allowBudgetClassCard!: AllowBudgetClassCardComponent;

  private cachedRoutes: NormalizedExceptionRoute[] = [];

  constructor() {
    this.form = this.fb.nonNullable.group({
      enabled: [true],
      routes: this.fb.array([this.buildRoute()]),
    });

    setupPolicyFormEnabledSync(this.form, this.destroyRef);

    effect(() => {
      const preset = this.preset();
      if (!preset) {
        this.cachedRoutes = [];
        this.applyRoutes([]);
        applyPolicyFormEnabledState(this.form);
        return;
      }

      this.cachedRoutes = preset.routes;
      this.applyRoutes(preset.routes);

      const hasData = preset.routes.length > 0 || preset.allowBudgetClass != null;
      if (hasData) {
        this.form.get('enabled')?.setValue(true, { emitEvent: false });
      }
      applyPolicyFormEnabledState(this.form);
    });

    effect(() => {
      const airports = this.catalogStore.airports();
      if (!airports.length || !this.cachedRoutes.length) {
        return;
      }
      this.applyRoutes(this.cachedRoutes);
    });
  }

  get routes(): FormArray {
    return this.form.get('routes') as FormArray;
  }

  addRoute(): void {
    this.routes.push(this.buildRoute());
  }

  removeRoute(index: number): void {
    if (this.routes.length > 1) {
      this.routes.removeAt(index);
    }
  }

  private applyRoutes(routes: NormalizedExceptionRoute[]): void {
    const targetLength = Math.max(routes.length, 1);

    while (this.routes.length > targetLength) {
      this.routes.removeAt(this.routes.length - 1, { emitEvent: false });
    }
    while (this.routes.length < targetLength) {
      this.routes.push(this.buildRoute(), { emitEvent: false });
    }

    for (let i = 0; i < routes.length; i++) {
      const route = routes[i];
      this.routes.at(i).patchValue(
        {
          from_id: route.from_id,
          to_id: route.to_id,
          budget: route.budget,
          trip: route.trip,
        },
        { emitEvent: false },
      );
    }

    if (routes.length === 0) {
      this.routes.at(0).patchValue(
        { from_id: 0, to_id: 0, budget: 0, trip: 'one_way' },
        { emitEvent: false },
      );
    }

    this.cdr.markForCheck();
  }

  private buildRoute(initial?: NormalizedExceptionRoute): FormGroup {
    return this.fb.nonNullable.group({
      from_id: [initial?.from_id ?? 0],
      to_id: [initial?.to_id ?? 0],
      budget: [initial?.budget ?? 0],
      trip: [initial?.trip ?? 'one_way'],
    });
  }

  getFormValue(): FlightExceptionTabFormValue {
    return {
      ...this.form.getRawValue(),
      allowBudgetClass:
        (this.allowBudgetClassCard?.getFormValue() as unknown as FlightExceptionTabFormValue['allowBudgetClass']) ??
        null,
    };
  }
}
