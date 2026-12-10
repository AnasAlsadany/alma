import { Component, DestroyRef, inject, ViewChild, computed, effect, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  AddTravelPolicyExceptionDialogComponent,
  ApprovalWalletCardComponent,
  BookingFareCardComponent,
  BookingRulesCardComponent,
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
  buildUpdateHolidayPolicyPayload,
  mapHolidayApprovalPreset,
  mapHolidayBookingFarePreset,
  mapHolidayBookingRulesPreset,
  mapHolidayLtaToSectorsPreset,
  mapPolicyServiceExceptionsFromApi,
  mapPolicyServiceExceptionsToFormValues,
  normalizeHolidayTravelPolicyService,
  cityNameById,
  countryNameById,
  type HolidayApprovalFormValue,
  type HolidayBookingFareFormValue,
  type HolidayBookingRulesFormValue,
  type HolidaySectorsFormValue,
} from '../../../services/utils';

@Component({
  selector: 'app-holiday-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    BookingFareCardComponent,
    BookingRulesCardComponent,
    ApprovalWalletCardComponent,
    AddTravelPolicyExceptionDialogComponent,
    SectorsPolicyCardComponent,
  ],
  templateUrl: './holiday-travel-policy.component.html',
  styleUrl: './holiday-travel-policy.component.css',
})
export class HolidayTravelPolicyComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly catalogStore = inject(PolicyCatalogStore);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);

  @ViewChild(BookingFareCardComponent) bookingFareCard!: BookingFareCardComponent;
  @ViewChild(BookingRulesCardComponent) bookingRulesCard!: BookingRulesCardComponent;
  @ViewChild(ApprovalWalletCardComponent) approvalWalletCard!: ApprovalWalletCardComponent;
  @ViewChild(SectorsPolicyCardComponent) sectorsPolicyCard?: SectorsPolicyCardComponent;

  readonly saving = this.travelPolicyFacade.saving;

  readonly exceptionDialogOpen = signal(false);
  readonly editingIndex = signal<number | null>(null);
  readonly exceptions = signal<TravelPolicyExceptionPayload[]>([]);

  readonly holidayService = computed(() => this.state.getService('holiday_package'));

  readonly holidayData = computed(() => {
    if (this.travelPolicyFacade.loadingDetail()) {
      return null;
    }
    return normalizeHolidayTravelPolicyService(this.holidayService());
  });

  readonly bookingFarePreset = computed(() => mapHolidayBookingFarePreset(this.holidayData()));
  readonly bookingRulesPreset = computed(() => mapHolidayBookingRulesPreset(this.holidayData()));
  readonly approvalPreset = computed(() => mapHolidayApprovalPreset(this.holidayData()));
  readonly sectorsPreset = computed(() => mapHolidayLtaToSectorsPreset(this.holidayData()));

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({});

    effect(() => {
      const data = this.holidayData();
      if (!data) {
        this.exceptions.set([]);
        return;
      }

      this.exceptions.set(
        mapPolicyServiceExceptionsFromApi({ exceptions: data.exceptions }),
      );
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

    const payload = buildUpdateHolidayPolicyPayload(
      policyId,
      (this.bookingFareCard?.getFormValue() ?? null) as unknown as HolidayBookingFareFormValue | null,
      (this.bookingRulesCard?.getFormValue() ?? null) as unknown as HolidayBookingRulesFormValue | null,
      (this.approvalWalletCard?.getFormValue() ?? null) as unknown as HolidayApprovalFormValue | null,
      (this.sectorsPolicyCard?.getFormValue() ?? null) as unknown as HolidaySectorsFormValue | null,
      mapPolicyServiceExceptionsToFormValues(this.exceptions()),
      this.metadataStore.metadata()?.budget_units ?? [],
    );

    this.travelPolicyFacade
      .updateHolidayPolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('holiday-packages');
          this.policyRouter.goToCreateTravelSection('visa-appointments');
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
}
