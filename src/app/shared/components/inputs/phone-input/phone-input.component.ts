import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface CountryCode {
  code: string;
  dialCode: string;
  flag: string;
  name: string;
}

@Component({
  selector: 'app-phone-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './phone-input.component.html',
  styleUrl: './phone-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PhoneInputComponent),
      multi: true
    }
  ]
})
export class PhoneInputComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() placeholder: string = '000-000-0000';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() errorMessage: string = '';
  @Input() showError: boolean = false;
  @Input() helpText: string = '';
  @Input() defaultCountry: string = '+966';
  @Input() searchable: boolean = true;

  value: string = '';
  selectedCountryCode: string = '+966';
  touched: boolean = false;
  isCountryDropdownOpen: boolean = false;
  searchTerm: string = '';

  // ControlValueAccessor implementation
  onChange = (value: string) => {};
  onTouched = () => {};

  // Common country codes
  countryCodes: CountryCode[] = [
    { code: 'SA', dialCode: '+966', flag: '🇸🇦', name: 'Saudi Arabia' },
    { code: 'AE', dialCode: '+971', flag: '🇦🇪', name: 'UAE' },
    { code: 'KW', dialCode: '+965', flag: '🇰🇼', name: 'Kuwait' },
    { code: 'BH', dialCode: '+973', flag: '🇧🇭', name: 'Bahrain' },
    { code: 'OM', dialCode: '+968', flag: '🇴🇲', name: 'Oman' },
    { code: 'QA', dialCode: '+974', flag: '🇶🇦', name: 'Qatar' },
    { code: 'JO', dialCode: '+962', flag: '🇯🇴', name: 'Jordan' },
    { code: 'EG', dialCode: '+20', flag: '🇪🇬', name: 'Egypt' },
    { code: 'LB', dialCode: '+961', flag: '🇱🇧', name: 'Lebanon' },
    { code: 'US', dialCode: '+1', flag: '🇺🇸', name: 'United States' },
    { code: 'GB', dialCode: '+44', flag: '🇬🇧', name: 'United Kingdom' },
    { code: 'IN', dialCode: '+91', flag: '🇮🇳', name: 'India' },
  ];

  constructor() {
    this.selectedCountryCode = this.defaultCountry;
  }

  writeValue(value: string): void {
    if (value) {
      // Remove country code if it exists in the value
      this.value = this.removeCountryCodeFromInput(value);
    } else {
      this.value = '';
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onPhoneInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    let inputValue = target.value;

    // Remove any existing country code from the input
    inputValue = this.removeCountryCodeFromInput(inputValue);

    // Store only the phone number part (without country code)
    this.value = inputValue;

    // Emit the full phone number with country code
    this.onChange(this.getFullPhoneNumber());
  }

  onBlur(): void {
    this.touched = true;
    this.onTouched();
  }

  selectCountryCode(countryCode: string): void {
    this.selectedCountryCode = countryCode;
    this.isCountryDropdownOpen = false;
    this.searchTerm = ''; // Clear search when selection is made
    this.onChange(this.getFullPhoneNumber());
  }

  toggleCountryDropdown(): void {
    if (!this.disabled) {
      this.isCountryDropdownOpen = !this.isCountryDropdownOpen;
    }
  }

  getFullPhoneNumber(): string {
    return this.selectedCountryCode + ' ' + this.value;
  }

  private removeCountryCodeFromInput(inputValue: string): string {
    // Remove any country code that might be at the beginning of the input
    for (const country of this.countryCodes) {
      const dialCode = country.dialCode;
      if (inputValue.startsWith(dialCode)) {
        // Remove the country code and any following space or dash
        return inputValue.substring(dialCode.length).replace(/^[\s\-]+/, '');
      }
    }
    return inputValue;
  }

  get hasError(): boolean {
    return this.showError && !!this.errorMessage;
  }

  get inputClasses(): string {
    const classes = ['phone-input'];
    if (this.hasError) classes.push('input-error');
    if (this.disabled) classes.push('input-disabled');
    return classes.join(' ');
  }

  get selectedCountry(): CountryCode | undefined {
    return this.countryCodes.find(country => country.dialCode === this.selectedCountryCode);
  }

  get filteredCountryCodes(): CountryCode[] {
    if (!this.searchTerm) {
      return this.countryCodes;
    }

    const searchLower = this.searchTerm.toLowerCase();
    return this.countryCodes.filter(country =>
      country.name.toLowerCase().includes(searchLower) ||
      country.dialCode.includes(this.searchTerm) ||
      country.code.toLowerCase().includes(searchLower)
    );
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value;
  }
}
