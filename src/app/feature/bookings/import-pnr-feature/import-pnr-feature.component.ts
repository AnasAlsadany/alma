import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from '../../../shared/components/inputs/radio-input/radio-input.component';
import { CheckboxInputComponent } from '../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import type { RadioOption } from '../../../shared/components/inputs/radio-input/radio-input.component';
import type { SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';

type TripMode = 'import' | 'existing' | 'new';

@Component({
  selector: 'app-import-pnr-feature',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    RadioInputComponent,
    CheckboxInputComponent,
    PageHeadComponent,
    CustomBtnComponent,
  ],
  templateUrl: './import-pnr-feature.component.html',
  styleUrl: './import-pnr-feature.component.css',
})
export class ImportPnrFeatureComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private subscription = new Subscription();

  mode: TripMode = 'import';

  tripTypeForm: FormGroup = this.fb.group({
    tripType: ['import' as TripMode],
  });

  importForm = this.buildImportForm();
  existingForm = this.buildExistingForm();
  newTripForm = this.buildNewTripForm();

  readonly tripTypeOptions: RadioOption[] = [
    { value: 'import', label: 'IMPORT_PNR' },
    { value: 'existing', label: 'EXISTING_TRIP' },
    { value: 'new', label: 'CREATE_NEW_TRIP' },
  ];

  readonly providerOptions: SelectOption[] = [
    { value: 'amadeus', label: 'Amadeus' },
    { value: 'sabre', label: 'Sabre' },
    { value: 'travelport', label: 'Travelport' },
    { value: 'apollo', label: 'Apollo' },
  ];

  readonly corporateOptions: SelectOption[] = [
    { value: 'corporate-1', label: 'Corporate One' },
    { value: 'corporate-2', label: 'Corporate Two' },
    { value: 'corporate-3', label: 'Corporate Three' },
  ];

  ngOnInit(): void {
    const tripTypeControl = this.tripTypeForm.get('tripType');
    if (tripTypeControl) {
      this.subscription.add(
        tripTypeControl.valueChanges.subscribe((value: TripMode) => {
          this.mode = value;
        })
      );
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private buildImportForm(): FormGroup {
    return this.fb.group({
      provider: ['', Validators.required],
      pnr: ['', Validators.required],
      travelerFirstName: ['', Validators.required],
      travelerLastName: ['', Validators.required],
      corporate: [''],
    });
  }

  private buildExistingForm(): FormGroup {
    return this.fb.group({
      tripId: ['', Validators.required],
    });
  }

  private buildNewTripForm(): FormGroup {
    return this.fb.group({
      tripName: ['', Validators.required],
      corporate: ['', Validators.required],
      travelerName: ['', Validators.required],
      billingEntity: ['', Validators.required],
      costCenter: ['', Validators.required],
      paymentMethod: ['', Validators.required],
      reasonOfTravel: ['', Validators.required],
      travelerRemark: ['', Validators.required],
      billToClient: [false],
      baseFare: [0, Validators.required],
      tax: [0, Validators.required],
      mealCharge: [null as number | null],
      baggageCharge: [null as number | null],
      seatCharge: [null as number | null],
      serviceFee: [0, Validators.required],
      markUp: [0, Validators.required],
      addOns: [null as number | null],
      totalFare: [{ value: 0, disabled: true }],
    });
  }

  onRetrieve(): void {
    if (this.mode === 'import') {
      console.log({ tripType: this.mode, ...this.importForm.value });
    } else if (this.mode === 'existing') {
      console.log({ tripType: this.mode, ...this.existingForm.value });
    }
    this.router.navigate(['existing'], {
      relativeTo: this.activatedRoute.parent,
    });
  }

  onPreview(): void {
    console.log({ tripType: this.mode, ...this.newTripForm.getRawValue() });
    this.router.navigate(['preview'], {
      relativeTo: this.activatedRoute.parent,
    });
  }

  isImportControlInvalid(controlName: string): boolean {
    const c = this.importForm.get(controlName);
    return c != null && c.invalid && c.touched;
  }

  isExistingControlInvalid(controlName: string): boolean {
    const c = this.existingForm.get(controlName);
    return c != null && c.invalid && c.touched;
  }

  isNewTripControlInvalid(controlName: string): boolean {
    const c = this.newTripForm.get(controlName);
    return c != null && c.invalid && c.touched;
  }
}
