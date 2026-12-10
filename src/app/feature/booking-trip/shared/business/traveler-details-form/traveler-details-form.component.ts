import {
  Component,
  inject,
  signal,
  computed,
  effect,
  input,
  ChangeDetectionStrategy,
  DestroyRef,
} from '@angular/core';
import { startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PhoneInputComponent } from 'src/app/shared/components/inputs/phone-input/phone-input.component';
import {
  RadioInputComponent,
  RadioOption,
} from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import type { TravelerData } from 'src/app/feature/booking-trip/pages/hotel-booking/services/api/travelers.service';
import type { TravelerFormValue } from './traveler-details-form.types';
import { TravelerPersonalDetailsService } from '../../services/traveler-personal-details.service';
import { resolveTravelerCountryLabel } from '../../utils/traveler-details.mapper.util';

type DocumentType = 'passport' | 'iqama';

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
    CheckboxInputComponent,
  ],
  templateUrl: './traveler-details-form.component.html',
  styleUrl: './traveler-details-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TravelerDetailsFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly titlesService = inject(TravelerPersonalDetailsService);
  private readonly locationService = inject(TravelerPersonalDetailsService);

  readonly travelerData = input<TravelerData | null>(null);
  readonly formDisabled = input<boolean>(false);
  /** Hides the red "*" required markers without touching validators. */
  readonly showRequiredMarks = input<boolean>(true);

  readonly travelerForm: FormGroup = this.buildForm();

  private readonly documentType = signal<DocumentType>('passport');

  readonly titleOptions = signal<SelectOption[]>([]);
  readonly countryOptions = signal<SelectOption[]>([]);

  readonly documentTypeOptions = computed<RadioOption[]>(() => [
    { value: 'passport', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.PASSPORT') },
    { value: 'iqama',    label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.IQAMA') },
  ]);

  readonly nationalityOptions = computed<SelectOption[]>(() => this.countryOptions());

  readonly documentNumberLabel = computed(() =>
    this.documentType() === 'iqama'
      ? this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.IQAMA_NUMBER') || 'Iqama number'
      : this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.PASSPORT_NUMBER') || 'Passport number',
  );

  readonly documentNumberPlaceholder = computed(() =>
    this.documentType() === 'iqama'
      ? this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.ENTER_IQAMA_NUMBER') || 'Enter iqama number'
      : this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.ENTER_PASSPORT_NUMBER') || 'Enter passport number',
  );

  readonly issuingCountryLabel = computed(() =>
    this.documentType() === 'iqama'
      ? this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.IQAMA_ISSUING_COUNTRY') || 'Iqama issuing country'
      : this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.ISSUING_COUNTRY') || 'Passport issuing country',
  );

  constructor() {
    this.syncDocumentType();
    this.watchTravelerData();
    this.watchFormDisabled();
    this.loadTitles();
    this.loadCountries();
  }

  getFormData(): TravelerFormValue {
    return this.travelerForm.value as TravelerFormValue;
  }

  countryLabel(value: unknown): string {
    return resolveTravelerCountryLabel(value as string | { name?: string; iso_code?: string } | null | undefined);
  }

  isFormValid(): boolean {
    return this.travelerForm.valid;
  }

  markAllFieldsAsTouched(): void {
    this.travelerForm.markAllAsTouched();
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.travelerForm.get(controlName);
    return !!control && control.invalid && control.touched;
  }

  getFieldError(controlName: string): string {
    const control = this.travelerForm.get(controlName);
    if (!control?.errors || !control.touched) {
      return '';
    }

    const errors = control.errors;
    const label = this.getFieldLabel(controlName);

    if (errors['required'] || errors['requiredTrue']) {
      return `${label} ${this.translate.instant('IS_REQUIRED')}`;
    }
    if (errors['minlength']) {
      return `${label} ${this.translate.instant('MUST_BE_AT_LEAST_2_CHARACTERS')}`;
    }
    if (errors['maxlength']) {
      if (controlName === 'passportNumber' && this.documentType() === 'passport') {
        return this.translate.instant('PASSPORT_NUMBER_MUST_BE_MAXIMUM_10_CHARACTERS');
      }
      return `${label} ${this.translate.instant('STAFF.VALIDATION.PATTERN')}`;
    }
    if (errors['email']) {
      return `${label} ${this.translate.instant('INVALID_EMAIL_ADDRESS')}`;
    }
    if (errors['saudiPhoneInvalid']) {
      return `${label} ${this.translate.instant('MUST_BE_9_DIGITS_STARTING_WITH_5')}`;
    }
    if (errors['phoneInvalid']) {
      return `${label} ${this.translate.instant('INVALID_PHONE_NUMBER_FORMAT')}`;
    }
    if (errors['pattern']) {
      if (controlName === 'passportNumber') {
        return this.documentType() === 'iqama'
          ? this.translate.instant('IQAMA_NUMBER_MUST_BE_10_DIGITS_STARTING_WITH_2')
          : this.translate.instant(
              'PASSPORT_NUMBER_MUST_CONTAIN_ONLY_LETTERS_AND_NUMBERS_MAX_10_CHARACTERS',
            );
      }
      return this.translate.instant('STAFF.VALIDATION.PATTERN');
    }

    return this.translate.instant('STAFF.VALIDATION.PATTERN');
  }

  resetForm(): void {
    this.travelerForm.reset({
      documentType: 'passport',
      title: '',
      nationality: '',
      countryOfResidence: '',
      confirmDetails: false,
    });
  }

  private buildForm(): FormGroup {
    return this.fb.group({
      documentType:           ['passport', Validators.required],
      title:                  ['', Validators.required],
      firstName:              ['', [Validators.required, Validators.minLength(2)]],
      middleName:             [''],
      lastName:               ['', [Validators.required, Validators.minLength(2)]],
      passportNumber:         ['', this.getDocumentNumberValidators('passport')],
      passportIssuingCountry: ['', Validators.required],
      expirationDate:         ['', Validators.required],
      issueDate:              ['', Validators.required],
      dateOfBirth:            ['', Validators.required],
      nationality:            ['', Validators.required],
      countryOfResidence:     ['', Validators.required],
      mobileNumber:           ['', [Validators.required, this.saudiPhoneValidator]],
      email:                  ['', [Validators.required, Validators.email]],
      confirmDetails:         [false, Validators.requiredTrue],
    });
  }

  private syncDocumentType(): void {
    const ctrl = this.travelerForm.get('documentType');
    if (!ctrl) return;
    ctrl.valueChanges
      .pipe(startWith(ctrl.value as DocumentType), takeUntilDestroyed(this.destroyRef))
      .subscribe((val: DocumentType) => {
        const documentType = val ?? 'passport';
        this.documentType.set(documentType);
        this.updateDocumentNumberValidators(documentType);
      });
  }

  private getDocumentNumberValidators(documentType: DocumentType) {
    if (documentType === 'iqama') {
      return [Validators.required, Validators.pattern(/^2[0-9]{9}$/)];
    }

    return [
      Validators.required,
      Validators.pattern(/^[A-Za-z0-9]{1,10}$/),
      Validators.maxLength(10),
    ];
  }

  private updateDocumentNumberValidators(documentType: DocumentType): void {
    const passportNumber = this.travelerForm.get('passportNumber');
    if (!passportNumber) return;

    passportNumber.setValidators(this.getDocumentNumberValidators(documentType));
    passportNumber.updateValueAndValidity({ emitEvent: false });
  }

  private saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const phoneValue = control.value.toString().trim();
    const cleanedPhone = phoneValue.replace(/[\s\-\(\)]/g, '');

    if (cleanedPhone.startsWith('+966')) {
      const numberAfterCode = cleanedPhone.substring(4);
      if (!/^5[0-9]{8}$/.test(numberAfterCode)) {
        return { saudiPhoneInvalid: true };
      }
    } else if (cleanedPhone.startsWith('966')) {
      const numberAfterCode = cleanedPhone.substring(3);
      if (!/^5[0-9]{8}$/.test(numberAfterCode)) {
        return { saudiPhoneInvalid: true };
      }
    } else if (cleanedPhone.startsWith('05')) {
      if (!/^05[0-9]{8}$/.test(cleanedPhone)) {
        return { saudiPhoneInvalid: true };
      }
    } else if (!/^[\+]?[0-9]{10,15}$/.test(cleanedPhone)) {
      return { phoneInvalid: true };
    }

    return null;
  }

  private getFieldLabel(controlName: string): string {
    const labels: Record<string, string> = {
      title: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.TITLE'),
      firstName: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.FIRST_NAME'),
      middleName: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MIDDLE_NAME'),
      lastName: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.LAST_NAME'),
      passportNumber: this.documentNumberLabel(),
      passportIssuingCountry: this.issuingCountryLabel(),
      expirationDate: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.EXPIRATION_DATE'),
      issueDate: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.ISSUE_DATE'),
      dateOfBirth: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.BIRTH_DATE'),
      nationality: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.NATIONALITY'),
      countryOfResidence: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.RESIDENCE'),
      mobileNumber: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MOBILE'),
      email: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.EMAIL'),
      confirmDetails: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.CONFIRM_DETAILS'),
    };

    return labels[controlName] || controlName;
  }

  /** Patches the form whenever travelerData changes. */
  private watchTravelerData(): void {
    effect(() => {
      const data = this.travelerData();
      if (data) {
        this.patchForm(data);
      }
    });
  }

  /** Enables / disables the form whenever formDisabled changes. */
  private watchFormDisabled(): void {
    effect(() => {
      const disabled = this.formDisabled();
      if (disabled) {
        this.travelerForm.disable({ emitEvent: false });
        return;
      }

      this.travelerForm.enable({ emitEvent: false });
      const data = this.travelerData();
      if (data) {
        this.patchForm(data);
      }
    });
  }

  private patchForm(data: TravelerData): void {
    const documentType = (data.document_type || 'passport') as DocumentType;
    this.updateDocumentNumberValidators(documentType);

    const patch = {
      documentType,
      title:                  data.title                    || '',
      firstName:              data.first_name               || '',
      middleName:             data.middle_name              || '',
      lastName:               data.last_name                || '',
      passportNumber:         data.document_number          || '',
      passportIssuingCountry: data.document_issuing_country || '',
      expirationDate:         this.toDateValue(data.document_expiration_date),
      issueDate:              this.toDateValue(data.document_issue_date),
      dateOfBirth:            this.toDateValue(data.date_of_birth),
      nationality:            data.nationality              || '',
      countryOfResidence:     data.country_of_residence     || '',
      mobileNumber:           data.mobile_number            || '',
      email:                  data.email                    || '',
      confirmDetails:         true,
    };

    // patchValue skips disabled controls — briefly enable so values are written.
    const shouldDisableAfter = this.formDisabled();
    if (this.travelerForm.disabled) {
      this.travelerForm.enable({ emitEvent: false });
    }
    this.travelerForm.patchValue(patch, { emitEvent: false });
    if (shouldDisableAfter) {
      this.travelerForm.disable({ emitEvent: false });
    }

    this.documentType.set(documentType);
  }

  private toDateValue(value: string | Date | null | undefined): Date | '' {
    if (!value) return '';
    if (value instanceof Date && !isNaN(value.getTime())) return value;
    const str = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [year, month, day] = str.split('-').map(Number);
      const local = new Date(year, month - 1, day);
      return isNaN(local.getTime()) ? '' : local;
    }
    const parsed = new Date(str);
    return isNaN(parsed.getTime()) ? '' : parsed;
  }

  private loadTitles(): void {
    this.titlesService
      .getTitles()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((titles) => {
        const options = titles.map((t) => ({ value: t.name, label: t.name }));
        const currentTitle = (this.travelerData()?.title ?? '').trim();
        if (currentTitle && !options.some((o) => o.value === currentTitle)) {
          options.unshift({ value: currentTitle, label: currentTitle });
        }
        this.titleOptions.set(options);
        const data = this.travelerData();
        if (data) {
          this.patchForm(data);
        }
      });
  }

  private loadCountries(): void {
    this.locationService
      .getPopularLocations(100)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((locations) => {
        const seen = new Set<string>();
        const options: SelectOption[] = [];
        for (const loc of locations) {
          const country = (loc.country ?? '').trim();
          if (!country || seen.has(country)) continue;
          seen.add(country);
          options.push({ value: country, label: country });
        }

        const data = this.travelerData();
        for (const country of [
          data?.nationality,
          data?.country_of_residence,
          data?.document_issuing_country,
        ]) {
          const label = (country ?? '').trim();
          if (!label || seen.has(label)) continue;
          seen.add(label);
          options.push({ value: label, label });
        }

        this.countryOptions.set(options);
        if (data) {
          this.patchForm(data);
        }
      });
  }
}
