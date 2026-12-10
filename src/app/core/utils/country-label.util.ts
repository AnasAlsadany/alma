import { TranslateService } from '@ngx-translate/core';

const COUNTRY_NAME_TO_KEY: Record<string, string> = {
  'Saudi Arabia': 'SAUDI_ARABIA',
  'United Arab Emirates': 'UAE',
  UAE: 'UAE',
  Kuwait: 'KUWAIT',
  Qatar: 'QATAR',
  Bahrain: 'BAHRAIN',
  Oman: 'OMAN',
  Egypt: 'EGYPT',
  Jordan: 'JORDAN',
  Lebanon: 'LEBANON',
  Syria: 'SYRIA',
  Iraq: 'IRAQ',
  Yemen: 'YEMEN',
  'United States': 'UNITED_STATES',
  'United Kingdom': 'UNITED_KINGDOM',
  India: 'INDIA',
  Pakistan: 'PAKISTAN',
};

export function getCountryLabel(
  country: {
    name?: string;
    country_name?: string;
    name_ar?: string;
    code?: string;
  },
  translate: TranslateService
): string {
  const name = (country.name || country.country_name || '').trim();

  if (translate.currentLang === 'ar' && country.name_ar) {
    return country.name_ar;
  }

  const key = COUNTRY_NAME_TO_KEY[name];
  if (key) {
    const translated = translate.instant(key);
    if (translated && translated !== key) {
      return translated;
    }
  }

  if (country.code) {
    const hotelKey = `HOTEL_BOOKING.TRAVELER_FORM.COUNTRIES.${country.code.toUpperCase()}`;
    const hotelTranslated = translate.instant(hotelKey);
    if (hotelTranslated && hotelTranslated !== hotelKey) {
      return hotelTranslated;
    }
  }

  return name;
}
