import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  ViewEncapsulation,
  computed,
  inject,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AddManuallyFormFactory } from './factories/add-manually-form.factory';
import { BasicDetailsSectionComponent } from './sections/basic-details-section/basic-details-section.component';
import { CabSectionComponent } from './sections/cab-section/cab-section.component';
import { CruiseSectionComponent } from './sections/cruise-section/cruise-section.component';
import { ExcursionSectionComponent } from './sections/excursion-section/excursion-section.component';
import { FlightSectionComponent } from './sections/flight-section/flight-section.component';
import { HolidaySectionComponent } from './sections/holiday-section/holiday-section.component';
import { HotelSectionComponent } from './sections/hotel-section/hotel-section.component';
import { VisaSectionComponent } from './sections/visa-section/visa-section.component';

@Component({
  selector: 'app-add-manually-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    BasicDetailsSectionComponent,
    FlightSectionComponent,
    HotelSectionComponent,
    CabSectionComponent,
    CruiseSectionComponent,
    HolidaySectionComponent,
    ExcursionSectionComponent,
    VisaSectionComponent,
  ],
  templateUrl: './add-manually-page.component.html',
  styleUrl: './add-manually-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AddManuallyPageComponent implements OnInit {
  private readonly route      = inject(ActivatedRoute);
  private readonly router     = inject(Router);
  private readonly factory    = inject(AddManuallyFormFactory);
  private readonly destroyRef = inject(DestroyRef);

  /** Typed root form — created once via the factory. */
  readonly form = this.factory.create();

  // ── Typed sub-group accessors passed to section components ──────────────
  get basicDetailsGroup() { return this.form.controls.basicDetails; }
  get flightRows()        { return this.form.controls.flightRows; }
  get hotelGroup()        { return this.form.controls.hotel; }
  get cabRows()           { return this.form.controls.cabRows; }
  get cruiseGroup()       { return this.form.controls.cruise; }
  get holidayGroup()      { return this.form.controls.holiday; }
  get excursionGroup()    { return this.form.controls.excursion; }
  get visaGroup()         { return this.form.controls.visa; }

  // ── Reactive service-type signal ─────────────────────────────────────────
  private readonly serviceTypeSignal = toSignal(
    this.form.controls.basicDetails.controls.serviceType.valueChanges,
    { initialValue: this.form.controls.basicDetails.controls.serviceType.value }
  );

  // ── Section visibility computed signals ──────────────────────────────────
  readonly isFlightType    = computed(() => this.serviceTypeSignal() === 'Flight');
  readonly isHotelType     = computed(() => this.serviceTypeSignal() === 'Hotel');
  readonly isCabType       = computed(() => this.serviceTypeSignal() === 'Cab');
  readonly isCruiseType    = computed(() => this.serviceTypeSignal() === 'Cruise');
  readonly isHolidayType   = computed(() => this.serviceTypeSignal() === 'Holiday');
  readonly isExcursionType = computed(() => this.serviceTypeSignal() === 'Excursion');
  readonly isVisaType      = computed(() => this.serviceTypeSignal() === 'Visa');

  readonly showPlaceholder = computed(() =>
    !this.isFlightType() &&
    !this.isHotelType()  &&
    !this.isCabType()    &&
    !this.isCruiseType() &&
    !this.isHolidayType() &&
    !this.isExcursionType() &&
    !this.isVisaType()
  );

  ngOnInit(): void {
    const basic = this.form.controls.basicDetails.controls;

    // Apply initial validators based on default service type
    this.switchDescriptionValidators(basic.serviceType.value);

    // Re-apply validators whenever service type changes
    basic.serviceType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type) => this.switchDescriptionValidators(type));
  }

  onCancel(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // TODO: wire up persistence/API call
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  /**
   * Switches the `required` validator between `description` (non-Visa)
   * and `importantInformation` / `eVisaProcess` (Visa).
   */
  private switchDescriptionValidators(type: string): void {
    const { description, importantInformation, eVisaProcess } =
      this.form.controls.basicDetails.controls;

    if (type === 'Visa') {
      description.clearValidators();
      importantInformation.setValidators(Validators.required);
      eVisaProcess.setValidators(Validators.required);
    } else {
      description.setValidators(Validators.required);
      importantInformation.clearValidators();
      eVisaProcess.clearValidators();
    }

    description.updateValueAndValidity({ emitEvent: false });
    importantInformation.updateValueAndValidity({ emitEvent: false });
    eVisaProcess.updateValueAndValidity({ emitEvent: false });
  }
}
