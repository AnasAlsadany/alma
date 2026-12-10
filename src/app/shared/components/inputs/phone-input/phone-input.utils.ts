import { ValidationErrors } from '@angular/forms';
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode as PhoneCountryCode,
} from 'libphonenumber-js';
import {
  CountryCode,
  CountryListCache,
  DEFAULT_PHONE_ISO,
  FLAG_FILE_BY_ISO,
  PREFERRED_ISO_BY_DIAL_CODE,
  PhoneLocale,
} from './phone-input.model';

const countryListCache = new Map<PhoneLocale, CountryListCache>();

export function normalizeLocale(lang: string): PhoneLocale {
  return lang.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export function getCachedCountryList(lang: string): CountryListCache {
  const locale = normalizeLocale(lang);
  const cached = countryListCache.get(locale);
  if (cached) {
    return cached;
  }

  const localizedNames = new Intl.DisplayNames([locale], { type: 'region' });
  const englishNames = locale === 'en'
    ? localizedNames
    : new Intl.DisplayNames(['en'], { type: 'region' });

  const countries = getCountries()
    .map((code) => ({
      code,
      dialCode: `+${getCountryCallingCode(code)}`,
      name: localizedNames.of(code) ?? code,
      englishName: englishNames.of(code) ?? code,
    }))
    .sort((left, right) => left.name.localeCompare(right.name, locale));

  const byDialCodeLength = [...countries].sort(
    (left, right) => right.dialCode.length - left.dialCode.length
  );

  const nextCache: CountryListCache = { countries, byDialCodeLength };
  countryListCache.set(locale, nextCache);
  return nextCache;
}

export function getFlagSrc(code: string | undefined): string {
  if (!code) {
    return '';
  }

  const fileName = FLAG_FILE_BY_ISO[code] ?? code.toLowerCase();
  return `/assets/flags/${fileName}.svg`;
}

export function findCountryByDialCodePrefix(
  inputValue: string,
  countriesByDialCodeLength: CountryCode[]
): CountryCode | undefined {
  return countriesByDialCodeLength.find((country) =>
    inputValue.startsWith(country.dialCode)
  );
}

export function stripDialCode(
  inputValue: string,
  countriesByDialCodeLength: CountryCode[]
): string {
  const matchedCountry = findCountryByDialCodePrefix(inputValue, countriesByDialCodeLength);
  if (!matchedCountry) {
    return inputValue;
  }

  return inputValue
    .substring(matchedCountry.dialCode.length)
    .replace(/^[\s-]+/, '');
}

export function buildFullPhoneNumber(
  nationalNumberRaw: string,
  selectedIso: PhoneCountryCode,
  selectedDialCode: string
): string {
  const nationalNumber = nationalNumberRaw.trim();
  if (!nationalNumber) {
    return '';
  }

  const parsed = parsePhoneNumberFromString(nationalNumber, selectedIso);
  if (parsed?.isValid()) {
    return `+${parsed.countryCallingCode} ${parsed.nationalNumber}`;
  }

  return `${selectedDialCode} ${nationalNumber}`;
}

export function getPhoneValidationError(
  rawValue: unknown,
  selectedIso: PhoneCountryCode,
  countriesByDialCodeLength: CountryCode[]
): ValidationErrors | null {
  const raw = String(rawValue ?? '').trim();
  if (!raw) {
    return null;
  }

  if (parsePhoneNumberFromString(raw, selectedIso)?.isValid()) {
    return null;
  }

  const nationalNumber = stripDialCode(raw, countriesByDialCodeLength).trim();
  if (!nationalNumber) {
    return { phoneInvalid: true };
  }

  return parsePhoneNumberFromString(nationalNumber, selectedIso)?.isValid()
    ? null
    : { phoneInvalid: true };
}

export function filterCountries(
  countries: CountryCode[],
  searchTerm: string
): CountryCode[] {
  if (!searchTerm) {
    return countries;
  }

  const searchLower = searchTerm.toLowerCase();
  return countries.filter((country) =>
    country.name.toLowerCase().includes(searchLower) ||
    (country.englishName?.toLowerCase().includes(searchLower) ?? false) ||
    country.dialCode.includes(searchTerm) ||
    country.code.toLowerCase().includes(searchLower)
  );
}

export function resolveIsoFromDialCode(
  dialCode: string,
  countries: CountryCode[]
): PhoneCountryCode | null {
  const matches = countries.filter((country) => country.dialCode === dialCode);
  const preferred = PREFERRED_ISO_BY_DIAL_CODE[dialCode];
  const match = matches.find((country) => country.code === preferred) ?? matches[0];
  return match ? (match.code as PhoneCountryCode) : null;
}

export function resolveDefaultIso(
  defaultCountry: string,
  countries: CountryCode[]
): PhoneCountryCode {
  const raw = (defaultCountry || '+966').trim();
  if (/^[A-Za-z]{2}$/.test(raw)) {
    return raw.toUpperCase() as PhoneCountryCode;
  }

  const dialCode = raw.startsWith('+') ? raw : `+${raw}`;
  return resolveIsoFromDialCode(dialCode, countries) ?? DEFAULT_PHONE_ISO;
}

export function parseIncomingPhoneValue(value: string): {
  country?: PhoneCountryCode;
  dialCode?: string;
  nationalNumber: string;
} | null {
  const parsed = parsePhoneNumberFromString(String(value));
  if (!parsed?.countryCallingCode) {
    return null;
  }

  return {
    country: parsed.country,
    dialCode: `+${parsed.countryCallingCode}`,
    nationalNumber: parsed.nationalNumber,
  };
}
