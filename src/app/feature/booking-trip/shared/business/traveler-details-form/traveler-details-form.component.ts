import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PhoneInputComponent } from 'src/app/shared/components/inputs/phone-input/phone-input.component';
import { RadioInputComponent, RadioOption } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-traveler-details-form',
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
  templateUrl: './traveler-details-form.component.html',
  styleUrl: './traveler-details-form.component.css'
})
export class TravelerDetailsFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private translate = inject(TranslateService);

  travelerForm!: FormGroup;

  // Signal to track document type for reactivity
  private documentType = signal<'passport' | 'iqama'>('passport');

  // Computed properties for dynamic labels based on document type
  documentNumberLabel = computed(() => {
    const docType = this.documentType();
    if (docType === 'iqama') {
      return this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.IQAMA_NUMBER') || this.translate.instant('IQAMA_NUMBER') || 'Iqama number';
    }
    return this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.PASSPORT_NUMBER') || 'Passport number';
  });

  documentNumberPlaceholder = computed(() => {
    const docType = this.documentType();
    if (docType === 'iqama') {
      return this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.ENTER_IQAMA_NUMBER') || this.translate.instant('ENTER_IQAMA_NUMBER') || 'Enter iqama number';
    }
    return this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.ENTER_PASSPORT_NUMBER') || 'Enter passport number';
  });

  issuingCountryLabel = computed(() => {
    const docType = this.documentType();
    if (docType === 'iqama') {
      return this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.IQAMA_ISSUING_COUNTRY') || 'Iqama issuing country';
    }
    return this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.ISSUING_COUNTRY') || 'Passport issuing country';
  });

  get translatedDocumentTypeOptions(): RadioOption[] {
    return [
      { value: 'passport', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.PASSPORT') },
      { value: 'iqama', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.IQAMA') }
    ];
  }

  get translatedTitleOptions(): SelectOption[] {
    return [
      { value: 'mr', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MR') },
      { value: 'mrs', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MRS') },
      { value: 'ms', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MS') },
      { value: 'dr', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.DR') }
    ];
  }

  get translatedCountryOptions(): SelectOption[] {
    return [
      { value: 'sa', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.SA') },
      { value: 'ae', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.AE') },
      { value: 'eg', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.EG') },
      { value: 'jo', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.JO') },
      { value: 'kw', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.KW') },
      { value: 'bh', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.BH') },
      { value: 'om', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.OM') },
      { value: 'qa', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.QA') },
      { value: 'lb', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.LB') },
      { value: 'sy', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.SY') },
      { value: 'iq', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.IQ') },
      { value: 'ye', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.YE') },
      { value: 'us', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.US') },
      { value: 'gb', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.GB') },
      { value: 'in', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.IN') },
      { value: 'pk', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.PK') }
    ];
  }

  get translatedNationalityOptions(): SelectOption[] {
    return [
      { value: 'saudi', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.SAUDI') },
      { value: 'emirati', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.EMIRATI') },
      { value: 'egyptian', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.EGYPTIAN') },
      { value: 'jordanian', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.JORDANIAN') },
      { value: 'kuwaiti', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.KUWAITI') },
      { value: 'bahraini', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.BAHRAINI') },
      { value: 'omani', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.OMANI') },
      { value: 'qatari', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.QATARI') },
      { value: 'lebanese', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.LEBANESE') },
      { value: 'syrian', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.SYRIAN') },
      { value: 'iraqi', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.IRAQI') },
      { value: 'yemeni', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.YEMENI') },
      { value: 'american', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.AMERICAN') },
      { value: 'british', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.BRITISH') },
      { value: 'indian', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.INDIAN') },
      { value: 'pakistani', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITIES.PAKISTANI') }
    ];
  }

  ngOnInit(): void {
    this.initForm();
    
    // Subscribe to documentType changes to update the signal
    this.travelerForm.get('documentType')?.valueChanges.subscribe((value: 'passport' | 'iqama') => {
      this.documentType.set(value || 'passport');
    });
    
    // Set initial value
    this.documentType.set(this.travelerForm.get('documentType')?.value || 'passport');
  }

  private initForm(): void {
    this.travelerForm = this.fb.group({
      documentType: ['passport', Validators.required],
      title: ['mr', Validators.required],
      firstName: ['Ahmed', Validators.required],
      middleName: ['Abdullah', Validators.required],
      lastName: ['Raisi', Validators.required],
      passportNumber: ['', Validators.required],
      passportIssuingCountry: ['', Validators.required],
      expirationDate: ['', Validators.required],
      issueDate: ['', Validators.required],
      dateOfBirth: ['02/10/1997', Validators.required],
      nationality: ['saudi', Validators.required],
      countryOfResidence: ['sa', Validators.required],
      mobileNumber: ['+966 050-872-3461', Validators.required],
      email: ['m.ahmedraisi@almatravel.co', [Validators.required, Validators.email]],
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
      nationality: 'saudi',
      countryOfResidence: 'sa',
      confirmDetails: false
    });
  }
}
