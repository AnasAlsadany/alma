import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent, PhoneInputComponent, SelectInputComponent, SelectOption } from 'shared/components/inputs';
import { RadioInputComponent, RadioOption } from 'shared/components/inputs/radio-input/radio-input.component';
import { CheckboxInputComponent } from 'shared/components/inputs/checkbox-input/checkbox-input.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  TRAIN_TRAVELER_FORM_DEFAULTS,
  TRAIN_TRAVELER_TITLE_VALUES,
  TRAIN_TRAVELER_COUNTRY_CODES,
  TRAIN_TRAVELER_NATIONALITY_CODES,
  TrainTravelerDocumentType
} from './train-traveler-details-form.constants';

@Component({
  selector: 'app-train-traveler-details-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    PhoneInputComponent,
    RadioInputComponent,
    CheckboxInputComponent
  ],
  templateUrl: './train-traveler-details-form.component.html',
  styleUrl: './train-traveler-details-form.component.css'
})
export class TrainTravelerDetailsFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  travelerForm!: FormGroup;

  private readonly lang = signal(this.translate.currentLang || this.translate.getDefaultLang() || 'en');
  private readonly documentType = signal<TrainTravelerDocumentType>(TRAIN_TRAVELER_FORM_DEFAULTS.documentType);

  readonly documentNumberLabel = computed(() => {
    this.lang();
    return this.translate.instant(
      this.documentType() === 'iqama'
        ? 'TRAIN_BOOKING.TRAVELER_FORM.IQAMA_NUMBER'
        : 'TRAIN_BOOKING.TRAVELER_FORM.PASSPORT_NUMBER'
    );
  });

  readonly documentNumberPlaceholder = computed(() => {
    this.lang();
    return this.translate.instant(
      this.documentType() === 'iqama'
        ? 'TRAIN_BOOKING.TRAVELER_FORM.ENTER_IQAMA_NUMBER'
        : 'TRAIN_BOOKING.TRAVELER_FORM.ENTER_PASSPORT_NUMBER'
    );
  });

  readonly issuingCountryLabel = computed(() => {
    this.lang();
    return this.translate.instant(
      this.documentType() === 'iqama'
        ? 'TRAIN_BOOKING.TRAVELER_FORM.IQAMA_ISSUING_COUNTRY'
        : 'TRAIN_BOOKING.TRAVELER_FORM.ISSUING_COUNTRY'
    );
  });

  readonly translatedDocumentTypeOptions = computed<RadioOption[]>(() => {
    this.lang();
    return [
      { value: 'passport', label: this.translate.instant('TRAIN_BOOKING.TRAVELER_FORM.PASSPORT') },
      { value: 'iqama', label: this.translate.instant('TRAIN_BOOKING.TRAVELER_FORM.IQAMA') }
    ];
  });

  readonly translatedTitleOptions = computed<SelectOption[]>(() => {
    this.lang();
    return TRAIN_TRAVELER_TITLE_VALUES.map((value) => ({
      value,
      label: this.translate.instant(`TRAIN_BOOKING.TRAVELER_FORM.${value.toUpperCase()}`)
    }));
  });

  readonly translatedCountryOptions = computed<SelectOption[]>(() => {
    this.lang();
    return TRAIN_TRAVELER_COUNTRY_CODES.map((code) => ({
      value: code,
      label: this.translate.instant(`TRAIN_BOOKING.TRAVELER_FORM.COUNTRIES.${code}`)
    }));
  });

  readonly translatedNationalityOptions = computed<SelectOption[]>(() => {
    this.lang();
    return TRAIN_TRAVELER_NATIONALITY_CODES.map((code) => ({
      value: code,
      label: this.translate.instant(`TRAIN_BOOKING.TRAVELER_FORM.NATIONALITIES.${code}`)
    }));
  });

  ngOnInit(): void {
    this.initForm();

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => {
        this.lang.set(lang);
      });

    this.travelerForm
      .get('documentType')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: TrainTravelerDocumentType) => {
        this.documentType.set(value || 'passport');
      });

    this.documentType.set((this.travelerForm.get('documentType')?.value as TrainTravelerDocumentType) || 'passport');
  }

  private initForm(): void {
    this.travelerForm = this.fb.group({
      documentType: [TRAIN_TRAVELER_FORM_DEFAULTS.documentType, Validators.required],
      title: [TRAIN_TRAVELER_FORM_DEFAULTS.title, Validators.required],
      firstName: [TRAIN_TRAVELER_FORM_DEFAULTS.firstName, Validators.required],
      middleName: [TRAIN_TRAVELER_FORM_DEFAULTS.middleName, Validators.required],
      lastName: [TRAIN_TRAVELER_FORM_DEFAULTS.lastName, Validators.required],
      passportNumber: ['', Validators.required],
      passportIssuingCountry: ['', Validators.required],
      expirationDate: ['', Validators.required],
      issueDate: ['', Validators.required],
      dateOfBirth: [TRAIN_TRAVELER_FORM_DEFAULTS.dateOfBirth, Validators.required],
      nationality: [TRAIN_TRAVELER_FORM_DEFAULTS.nationality, Validators.required],
      countryOfResidence: [TRAIN_TRAVELER_FORM_DEFAULTS.countryOfResidence, Validators.required],
      mobileNumber: [TRAIN_TRAVELER_FORM_DEFAULTS.mobileNumber, Validators.required],
      email: [TRAIN_TRAVELER_FORM_DEFAULTS.email, [Validators.required, Validators.email]],
      confirmDetails: [false, Validators.requiredTrue]
    });
  }

  getFormData(): any {
    return this.travelerForm.value;
  }

  isFormValid(): boolean {
    return this.travelerForm.valid;
  }

  resetForm(): void {
    this.travelerForm.reset({
      documentType: 'passport',
      title: 'mr',
      nationality: 'SAUDI',
      countryOfResidence: 'SA',
      confirmDetails: false
    });
  }
}
