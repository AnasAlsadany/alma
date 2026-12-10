import type { CountryCode as PhoneCountryCode } from 'libphonenumber-js';

export interface CountryCode {
  code: string;
  dialCode: string;
  name: string;
  englishName?: string;
}

export interface CountryListCache {
  countries: CountryCode[];
  byDialCodeLength: CountryCode[];
}

export type PhoneLocale = 'ar' | 'en';

export const PREFERRED_ISO_BY_DIAL_CODE: Record<string, PhoneCountryCode> = {
  '+1': 'US',
  '+7': 'RU',
  '+44': 'GB',
  '+47': 'NO',
  '+61': 'AU',
  '+212': 'MA',
  '+262': 'RE',
  '+358': 'FI',
  '+590': 'GP',
  '+599': 'CW',
};

export const FLAG_FILE_BY_ISO: Record<string, string> = {
  AC: 'sh-ac',
  TA: 'sh-ta',
};

export const DEFAULT_PHONE_COUNTRY = '+966';
export const DEFAULT_PHONE_ISO: PhoneCountryCode = 'SA';
