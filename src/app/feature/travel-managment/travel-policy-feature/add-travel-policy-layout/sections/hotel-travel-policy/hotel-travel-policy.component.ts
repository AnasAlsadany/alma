import { Component, DestroyRef, inject, ViewChild, signal, effect, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import {
  AddTravelPolicyExceptionDialogComponent,
  ApprovalWalletCardComponent,
  BudgetPaymentCardComponent,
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
  buildUpdateHotelPolicyPayload,
  cityNameById,
  countryNameById,
  mapHotelApprovalPreset,
  mapHotelBudgetPreset,
  mapPolicyServiceExceptionsFromApi,
  mapPolicyServiceExceptionsToFormValues,
  type HotelApprovalFormValue,
  type HotelBudgetFormValue,
  type HotelPolicyFormValue,
} from '../../../services/utils';

@Component({
  selector: 'app-hotel-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    SelectInputComponent,
    ToggleInputComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
    AddTravelPolicyExceptionDialogComponent,
  ],
  templateUrl: './hotel-travel-policy.component.html',
  styleUrl: './hotel-travel-policy.component.css',
})
export class HotelTravelPolicyComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly catalogStore = inject(PolicyCatalogStore);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);

  @ViewChild(BudgetPaymentCardComponent) budgetPaymentCard!: BudgetPaymentCardComponent;
  @ViewChild(ApprovalWalletCardComponent) approvalWalletCard!: ApprovalWalletCardComponent;

  readonly saving = this.travelPolicyFacade.saving;
  readonly exceptionDialogOpen = signal(false);
  readonly editingIndex = signal<number | null>(null);
  readonly exceptions = signal<TravelPolicyExceptionPayload[]>([]);

  readonly mealPlanOptions = this.metadataStore.mealPlanSelectOptions;

  readonly hotelService = computed(() => this.state.getService('hotel'));

  readonly hotelBudgetPreset = computed(() => mapHotelBudgetPreset(this.hotelService()));
  readonly hotelApprovalPreset = computed(() => mapHotelApprovalPreset(this.hotelService()));

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      hotelCategoryEnabled: [true],
      mealPlan: [''],
      hotelStarRating: [1],
      bookingRulesEnabled: [true],
      advanceBookingDays: [''],
    });

    effect(() => {
      const hotelService = this.hotelService();
      if (!hotelService?.hotel_rule) {
        return;
      }

      const rule = hotelService.hotel_rule;
      this.form.patchValue({
        hotelCategoryEnabled: true,
        mealPlan: rule.meal_plan ?? '',
        hotelStarRating: rule.hotel_star_rating ?? 1,
        bookingRulesEnabled: rule.advanced_booking_days != null,
        advanceBookingDays:
          rule.advanced_booking_days != null ? String(rule.advanced_booking_days) : '',
      });

      this.exceptions.set(mapPolicyServiceExceptionsFromApi(hotelService));
    });
  }

  setStarRating(rating: number): void {
    this.form.patchValue({ hotelStarRating: rating });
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

    const payload = buildUpdateHotelPolicyPayload(
      policyId,
      this.form.getRawValue() as HotelPolicyFormValue,
      (this.budgetPaymentCard?.getFormValue() ?? null) as unknown as HotelBudgetFormValue | null,
      (this.approvalWalletCard?.getFormValue() ?? null) as unknown as HotelApprovalFormValue | null,
      mapPolicyServiceExceptionsToFormValues(this.exceptions()),
      this.metadataStore.metadata()?.budget_units ?? [],
    );

    this.travelPolicyFacade
      .updateHotelPolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('hotels');
          this.policyRouter.goToCreateTravelSection('car-rental');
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
