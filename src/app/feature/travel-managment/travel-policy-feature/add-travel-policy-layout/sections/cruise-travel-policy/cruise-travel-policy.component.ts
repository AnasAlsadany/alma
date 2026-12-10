import { Component, inject, ViewChild, computed, effect, signal } from '@angular/core';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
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
import {
  PolicyCatalogStore,
  PolicyMetadataStore,
  TravelPolicyFacade,
} from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildUpdateCruisePolicyPayload,
  cityNameById,
  countryNameById,
  mapCruiseApprovalPreset,
  mapCruiseBookingFarePreset,
  mapCruiseBookingRulesPreset,
  mapCruiseBudgetPreset,
  mapCruiseExceptionsToPayload,
  mapCruiseSectorsPreset,
  readCruiseExceptionsFromService,
  type CruiseApprovalFormValue,
  type CruiseBookingFareFormValue,
  type CruiseBookingRulesFormValue,
  type CruiseBudgetFormValue,
  type CruiseSectorsFormValue,
} from '../../../services/utils';

@Component({
  selector: 'app-cruise-travel-policy',
  standalone: true,
  imports: [
    TranslateModule,
    CustomBtnComponent,
    BookingFareCardComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
    AddTravelPolicyExceptionDialogComponent,
    SectorsPolicyCardComponent,
  ],
  templateUrl: './cruise-travel-policy.component.html',
  styleUrl: './cruise-travel-policy.component.css',
})
export class CruiseTravelPolicyComponent {
  private readonly destroyRef = inject(DestroyRef);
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

  readonly cruiseService = computed(() => this.state.getService('cruise'));
  readonly cruiseRule = computed(() => this.cruiseService()?.cruise_rule ?? null);

  readonly bookingFarePreset = computed(() =>
    mapCruiseBookingFarePreset(this.cruiseRule(), this.cruiseService()?.cruise_preferred_ships),
  );
  readonly bookingRulesPreset = computed(() => mapCruiseBookingRulesPreset(this.cruiseRule()));
  readonly budgetPreset = computed(() => mapCruiseBudgetPreset(this.cruiseRule()));
  readonly approvalPreset = computed(() => mapCruiseApprovalPreset(this.cruiseRule()));
  readonly sectorsPreset = computed(() => mapCruiseSectorsPreset(this.cruiseRule()));

  constructor() {
    effect(() => {
      const service = this.cruiseService();
      if (!service) {
        return;
      }
      this.exceptions.set(readCruiseExceptionsFromService(service));
    });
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

    const payload = buildUpdateCruisePolicyPayload(
      policyId,
      (this.bookingFareCard?.getFormValue() ?? null) as unknown as CruiseBookingFareFormValue | null,
      (this.bookingRulesCard?.getFormValue() ?? null) as unknown as CruiseBookingRulesFormValue | null,
      (this.budgetPaymentCard?.getFormValue() ?? null) as unknown as CruiseBudgetFormValue | null,
      (this.approvalWalletCard?.getFormValue() ?? null) as unknown as CruiseApprovalFormValue | null,
      (this.sectorsPolicyCard?.getFormValue() ?? null) as unknown as CruiseSectorsFormValue | null,
      mapCruiseExceptionsToPayload(this.exceptions()),
      this.metadataStore.metadata()?.budget_units ?? [],
    );

    this.travelPolicyFacade
      .updateCruisePolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('cruise');
          this.policyRouter.goToCreateTravelSection('employee');
          return;
        }

        this.state.setPolicyId(data.id);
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
      this.exceptions.update((list) => [...list, payload]);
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
}
