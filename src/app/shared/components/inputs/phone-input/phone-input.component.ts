import { Component, DestroyRef, Injector, Input, OnInit, forwardRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  ControlValueAccessor,
  FormsModule,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  NgControl,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { type CountryCode as PhoneCountryCode } from 'libphonenumber-js';
import {
  CountryCode,
  DEFAULT_PHONE_COUNTRY,
  DEFAULT_PHONE_ISO,
} from './phone-input.model';
import {
  buildFullPhoneNumber,
  filterCountries,
  findCountryByDialCodePrefix,
  getCachedCountryList,
  getFlagSrc,
  getPhoneValidationError,
  parseIncomingPhoneValue,
  resolveDefaultIso,
  resolveIsoFromDialCode,
  stripDialCode,
} from './phone-input.utils';

export type { CountryCode } from './phone-input.model';

@Component({
  selector: 'app-phone-input',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './phone-input.component.html',
  styleUrl: './phone-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PhoneInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => PhoneInputComponent),
      multi: true,
    },
  ],
})
export class PhoneInputComponent implements ControlValueAccessor, Validator, OnInit {
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  @Input() label: string = '';
  @Input() placeholder: string = '000-000-0000';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() errorMessage: string = '';
  @Input() showError: boolean = false;
  @Input() helpText: string = '';
  @Input() defaultCountry: string = DEFAULT_PHONE_COUNTRY;
  @Input() searchable: boolean = true;

  value: string = '';
  selectedIso: PhoneCountryCode = DEFAULT_PHONE_ISO;
  touched: boolean = false;
  isCountryDropdownOpen: boolean = false;
  searchTerm: string = '';
  phoneInvalid: boolean = false;
  countryCodes: CountryCode[] = [];

  private countryWasSet = false;
  private countriesByDialCodeLength: CountryCode[] = [];
  private selectedCountryCache: CountryCode | undefined;
  private filteredCountriesCache: CountryCode[] = [];
  private lastSearchTerm = '';
  private hostControl: AbstractControl | null = null;
  private lastEmittedValue = '';
  private onValidatorChange: () => void = () => {};

  onChange = (_value: string) => {};
  onTouched = () => {};

  constructor() {
    this.applyCountryList(this.translate.currentLang || 'en');
  }

  ngOnInit(): void {
    this.hostControl = this.injector.get(NgControl, null, { optional: true })?.control ?? null;

    if (!this.countryWasSet) {
      this.applyDefaultCountry();
    }

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        this.applyCountryList(event.lang);
      });
  }

  writeValue(value: string): void {
    if (!value) {
      this.value = '';
      this.phoneInvalid = false;
      this.lastEmittedValue = '';
      return;
    }

    const parsed = parseIncomingPhoneValue(String(value));
    if (parsed) {
      if (parsed.country) {
        this.setSelectedIso(parsed.country);
      } else if (parsed.dialCode) {
        this.selectIsoByDialCode(parsed.dialCode);
      }
      this.countryWasSet = true;
      this.value = parsed.nationalNumber;
      this.lastEmittedValue = this.getFullPhoneNumber();
      return;
    }

    this.applyRawValue(String(value));
    this.lastEmittedValue = this.getFullPhoneNumber();
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const error = getPhoneValidationError(
      control.value,
      this.selectedIso,
      this.countriesByDialCodeLength
    );
    this.phoneInvalid = !!error;
    return error;
  }

  onPhoneInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = stripDialCode(target.value, this.countriesByDialCodeLength);
    this.emitValue();
  }

  onBlur(): void {
    this.touched = true;
    this.onTouched();
  }

  selectCountry(country: CountryCode): void {
    const previousValue = this.lastEmittedValue;
    this.setSelectedIso(country.code as PhoneCountryCode);
    this.countryWasSet = true;
    this.isCountryDropdownOpen = false;
    this.setSearchTerm('');
    this.emitValue(previousValue);
  }

  toggleCountryDropdown(): void {
    if (!this.disabled) {
      this.isCountryDropdownOpen = !this.isCountryDropdownOpen;
      if (!this.isCountryDropdownOpen) {
        this.setSearchTerm('');
      }
    }
  }

  closeCountryDropdown(): void {
    this.isCountryDropdownOpen = false;
    this.setSearchTerm('');
  }

  flagSrc(code: string | undefined): string {
    return getFlagSrc(code);
  }

  hideMissingFlag(event: Event): void {
    (event.target as HTMLImageElement).hidden = true;
  }

  get hasError(): boolean {
    return (this.showError && !!this.errorMessage) || this.showBuiltInError;
  }

  get showBuiltInError(): boolean {
    if (this.showError && this.errorMessage) {
      return false;
    }

    const controlTouched = this.touched || !!this.hostControl?.touched;
    return controlTouched && this.phoneInvalid;
  }

  get inputClasses(): string {
    const classes = ['phone-input'];
    if (this.hasError) {
      classes.push('input-error');
    }
    if (this.disabled) {
      classes.push('input-disabled');
    }
    return classes.join(' ');
  }

  get selectedCountry(): CountryCode | undefined {
    return this.selectedCountryCache;
  }

  get selectedDialCode(): string {
    return this.selectedCountryCache?.dialCode ?? this.defaultCountry;
  }

  get filteredCountryCodes(): CountryCode[] {
    return this.filteredCountriesCache;
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.setSearchTerm(target.value);
  }

  private emitValue(previousValue: string = this.lastEmittedValue): void {
    const nextValue = this.getFullPhoneNumber();
    this.lastEmittedValue = nextValue;
    this.onChange(nextValue);

    if (nextValue === previousValue) {
      this.onValidatorChange();
    }
  }

  private getFullPhoneNumber(): string {
    return buildFullPhoneNumber(this.value, this.selectedIso, this.selectedDialCode);
  }

  private applyRawValue(inputValue: string): void {
    const matchedCountry = findCountryByDialCodePrefix(
      inputValue,
      this.countriesByDialCodeLength
    );

    if (!matchedCountry) {
      this.value = inputValue;
      return;
    }

    this.setSelectedIso(matchedCountry.code as PhoneCountryCode);
    this.countryWasSet = true;
    this.value = inputValue
      .substring(matchedCountry.dialCode.length)
      .replace(/^[\s-]+/, '');
  }

  private applyCountryList(lang: string): void {
    const cache = getCachedCountryList(lang);
    this.countryCodes = cache.countries;
    this.countriesByDialCodeLength = cache.byDialCodeLength;
    this.refreshSelectedCountryCache();
    this.refreshFilteredCountriesCache(true);
  }

  private applyDefaultCountry(): void {
    this.setSelectedIso(resolveDefaultIso(this.defaultCountry, this.countryCodes));
  }

  private selectIsoByDialCode(dialCode: string): void {
    const iso = resolveIsoFromDialCode(dialCode, this.countryCodes);
    if (iso) {
      this.setSelectedIso(iso);
    }
  }

  private setSelectedIso(iso: PhoneCountryCode): void {
    this.selectedIso = iso;
    this.refreshSelectedCountryCache();
  }

  private setSearchTerm(term: string): void {
    this.searchTerm = term;
    this.refreshFilteredCountriesCache();
  }

  private refreshSelectedCountryCache(): void {
    this.selectedCountryCache = this.countryCodes.find(
      (country) => country.code === this.selectedIso
    );
  }

  private refreshFilteredCountriesCache(force = false): void {
    if (!force && this.searchTerm === this.lastSearchTerm) {
      return;
    }

    this.lastSearchTerm = this.searchTerm;
    this.filteredCountriesCache = filterCountries(this.countryCodes, this.searchTerm);
  }
}
