import { Component, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from '../../../shared/components/inputs/radio-input/radio-input.component';
import { CheckboxInputComponent } from '../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { UploadManualBookingPopupComponent } from './components/upload-manual-booking-popup/upload-manual-booking-popup.component';
import { AddNewSupplierPopupComponent, type AddSupplierFormValue } from './components/add-new-supplier-popup/add-new-supplier-popup.component';
import { FlightDetailsFormComponent } from './components/service-details/flight-details/flight-details-form/flight-details-form.component';
import { HotelDetailsFormComponent } from './components/service-details/hotel-details-form/hotel-details-form.component';
import { TrainDetailsFormComponent } from './components/service-details/train-details/train-details-form/train-details-form.component';
import { CabDetailsFormComponent } from './components/service-details/cab-details-form/cab-details-form.component';
import { CruiseDetailsFormComponent } from './components/service-details/cruise-details-form/cruise-details-form.component';
import { HolidayPackageDetailsFormComponent } from './components/service-details/holiday-package-details-form/holiday-package-details-form.component';
import { ExcursionDetailsFormComponent } from './components/service-details/excursion-details/excursion-details-form/excursion-details-form.component';
import { VisaDetailsFormComponent } from './components/service-details/visa-details-form/visa-details-form.component';
import { InsuranceDetailsFormComponent } from './components/service-details/insurance-details-form/insurance-details-form.component';
import { ManualBookingWizardFacade } from './services/state/manual-booking-wizard.facade';
import type { OfflineBookingType, OfflineServiceType } from './services/models/offline-bookings.model';
import type { RadioOption } from '../../../shared/components/inputs/radio-input/radio-input.component';
import type { SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';

type TripMode = 'existing' | 'new';

@Component({
  selector: 'app-manual-booking-feature',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    RadioInputComponent,
    CheckboxInputComponent,
    PageHeadComponent,
    CustomBtnComponent,
    UploadManualBookingPopupComponent,
    AddNewSupplierPopupComponent,
    FlightDetailsFormComponent,
    HotelDetailsFormComponent,
    TrainDetailsFormComponent,
    CabDetailsFormComponent,
    CruiseDetailsFormComponent,
    HolidayPackageDetailsFormComponent,
    ExcursionDetailsFormComponent,
    VisaDetailsFormComponent,
    InsuranceDetailsFormComponent,
  ],
  templateUrl: './manual-booking-feature.component.html',
  styleUrl: './manual-booking-feature.component.css',
})
export class ManualBookingFeatureComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  readonly facade = inject(ManualBookingWizardFacade);
  private subscription = new Subscription();

  readonly openUploadPopup = signal(false);
  readonly openAddSupplierPopup = signal(false);
  mode: TripMode = 'new';

  readonly tripTypeOptions: RadioOption[] = [
    { value: 'existing', label: 'EXISTING_TRIP' },
    { value: 'new', label: 'CREATE_NEW_TRIP' },
  ];

  bookingTypeForm: FormGroup = this.fb.group({
    bookingType: ['business' as OfflineBookingType],
  });

  tripTypeForm: FormGroup = this.fb.group({
    tripType: ['new' as TripMode],
  });

  existingForm = this.fb.group({
    tripId: ['', Validators.required],
  });

  envelopeForm = this.facade.buildEnvelopeForm();
  detailsForm = this.facade.buildDetailsForm('flight');

  /** Keep sourceId disabled via FormControl API (not template [disabled]). */
  private readonly syncSourceIdDisabled = effect(() => {
    const sourceControl = this.envelopeForm.get('sourceId');
    if (!sourceControl) {
      return;
    }
    if (this.facade.manualSupplier()) {
      sourceControl.disable({ emitEvent: false });
    } else {
      sourceControl.enable({ emitEvent: false });
    }
  });

  ngOnInit(): void {
    this.facade.loadOptions();
    this.facade.searchCorporates('');
    this.facade.loadServiceReference('flight');

    const tripTypeControl = this.tripTypeForm.get('tripType');
    if (tripTypeControl) {
      this.subscription.add(
        tripTypeControl.valueChanges.subscribe((value: TripMode) => {
          this.mode = value;
        }),
      );
    }

    this.subscription.add(
      this.bookingTypeForm.get('bookingType')!.valueChanges.subscribe((bt: OfflineBookingType) => {
        this.facade.updateTravelerValidators(this.envelopeForm, bt);
      }),
    );

    this.subscription.add(
      this.envelopeForm.get('corporateId')!.valueChanges.subscribe((id: number | null) => {
        const label = this.facade.corporateOptions().find((o) => o.value === id)?.label;
        this.envelopeForm.patchValue(
          { travelerIds: [], invoiceProfileId: null, costCenterId: null, sourceId: null },
          { emitEvent: false },
        );
        this.facade.onCorporateSelected(id, label);
        this.facade.onTravelersSelected([], this.envelopeForm);
        this.facade.loadSources(id, this.currentServiceType);
      }),
    );

    this.subscription.add(
      this.envelopeForm.get('travelerIds')!.valueChanges.subscribe((travelerIds: number[]) => {
        this.facade.onTravelersSelected(travelerIds, this.envelopeForm);
      }),
    );

    this.subscription.add(
      this.envelopeForm.get('sourceId')!.valueChanges.subscribe((sourceId: number | null) => {
        if (sourceId) {
          this.facade.clearManualSupplier();
        }
      }),
    );

    this.subscription.add(
      this.envelopeForm.get('serviceType')!.valueChanges.subscribe((service: OfflineServiceType) => {
        this.detailsForm = this.facade.buildDetailsForm(service);
        this.facade.loadServiceReference(service);
        const corporateId = this.envelopeForm.get('corporateId')?.value as number | null;
        this.facade.loadSources(corporateId, service);
      }),
    );

    const fareFields = ['baseFare', 'tax', 'serviceFee', 'discount', 'markup'];
    for (const field of fareFields) {
      this.subscription.add(
        this.envelopeForm.get(field)!.valueChanges.subscribe(() => {
          this.facade.recalculateTotalFare(this.envelopeForm);
        }),
      );
    }

    this.facade.updateTravelerValidators(this.envelopeForm, 'business');
    this.facade.recalculateTotalFare(this.envelopeForm);

    if (this.facade.wizardState()) {
      this.restoreFormsFromWizardState();
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  get bookingTypeOptions(): RadioOption[] {
    return this.facade.getBookingTypeOptions().map((o) => ({
      value: o.value,
      label: String(o.label),
    }));
  }

  get serviceTypeOptions(): SelectOption[] {
    return this.facade.getServiceTypeOptions();
  }

  get paymentModeOptions(): SelectOption[] {
    return this.facade.getPaymentModeOptions();
  }

  get isGuestBooking(): boolean {
    return this.bookingTypeForm.get('bookingType')?.value === 'guest';
  }

  get currentServiceType(): OfflineServiceType {
    return this.envelopeForm.get('serviceType')?.value ?? 'flight';
  }

  onImportOffline(): void {
    this.openUploadPopup.set(true);
  }

  onCloseUploadPopup(): void {
    this.openUploadPopup.set(false);
  }

  onAddNewSupplier(): void {
    this.openAddSupplierPopup.set(true);
  }

  onCloseAddSupplierPopup(): void {
    this.openAddSupplierPopup.set(false);
  }

  onManualSupplierSaved(value: AddSupplierFormValue): void {
    this.facade.setManualSupplier(value);
    this.envelopeForm.patchValue({ sourceId: null }, { emitEvent: false });
    this.openAddSupplierPopup.set(false);
  }

  onCorporateSearch(term: string): void {
    this.facade.searchCorporates(term);
  }

  onRetrieve(): void {
    if (this.mode === 'existing') {
      if (this.existingForm.valid) {
        this.router.navigate(['existing'], {
          relativeTo: this.activatedRoute.parent ?? this.activatedRoute,
        });
      } else {
        this.existingForm.markAllAsTouched();
      }
    }
  }

  onPreview(): void {
    if (this.mode !== 'new') return;

    const bookingType = this.bookingTypeForm.get('bookingType')?.value as OfflineBookingType;
    this.facade
      .checkBeforePreview(bookingType, this.envelopeForm, this.detailsForm)
      .subscribe((canPreview) => {
        if (!canPreview) {
          return;
        }

        this.router.navigate(['preview'], {
          relativeTo: this.activatedRoute.parent ?? this.activatedRoute,
        });
      });
  }

  isExistingControlInvalid(controlName: string): boolean {
    const c = this.existingForm.get(controlName);
    return c != null && c.invalid && c.touched;
  }

  isEnvelopeControlInvalid(controlName: string): boolean {
    const c = this.envelopeForm.get(controlName);
    return c != null && c.invalid && c.touched;
  }

  isDetailsControlInvalid = (controlName: string): boolean => {
    const c = this.detailsForm.get(controlName);
    return c != null && c.invalid && c.touched;
  };

  private restoreFormsFromWizardState(): void {
    const restored = this.facade.restoreWizardState(
      this.bookingTypeForm,
      this.envelopeForm,
      this.detailsForm,
    );
    if (restored) {
      this.detailsForm = restored;
    }
  }
}
