import {
  CONTENT_CONTROL_ALL_CATEGORY_ICON,
  CONTENT_CONTROL_ALL_CATEGORY_ID,
} from '../constants/content-control-api.constants';
import type {
  ContentControlSidebarCategory,
  VendorServiceOption,
} from '../models/content-control.models';

/** Fixed sidebar icon per API `service_types[].value`. */
const VENDOR_SERVICE_ICON_BY_VALUE: Record<string, string> = {
  flight: '/assets/icons/ic_flights.svg',
  train: '/assets/icons/Railway Station.svg',
  hotels: '/assets/icons/ic_hotel.svg',
  cruise: '/assets/icons/ic_cruise.svg',
  cabs: '/assets/icons/ic_cab.svg',
  holiday_package: '/assets/icons/ic_holidays.svg',
  insurance: '/assets/icons/ic_insurance.svg',
  visa: '/assets/icons/ic_visa.svg',
  esim: '/assets/icons/ic_eSim.svg',
  excursion: '/assets/icons/ic_excursion.svg',
};

export function resolveVendorServiceIcon(value: string): string {
  if (value === CONTENT_CONTROL_ALL_CATEGORY_ID) {
    return CONTENT_CONTROL_ALL_CATEGORY_ICON;
  }
  return VENDOR_SERVICE_ICON_BY_VALUE[value.toLowerCase()] ?? CONTENT_CONTROL_ALL_CATEGORY_ICON;
}

/** Maps API `service_types[].value` to `CONTENT_CONTROL.*` i18n keys. */
export function resolveVendorServiceLabelKey(value: string): string | null {
  const keys: Record<string, string> = {
    flight: 'CONTENT_CONTROL.FLIGHTS',
    train: 'CONTENT_CONTROL.TRAIN',
    hotels: 'CONTENT_CONTROL.HOTELS',
    hotel: 'CONTENT_CONTROL.HOTELS',
    cruise: 'CONTENT_CONTROL.CRUISE',
    cabs: 'CONTENT_CONTROL.CAB',
    cab: 'CONTENT_CONTROL.CAB',
    holiday_package: 'CONTENT_CONTROL.HOLIDAY_PACKAGES',
    insurance: 'CONTENT_CONTROL.INSURANCE',
    visa: 'CONTENT_CONTROL.VISA_APPOINTMENTS',
    esim: 'CONTENT_CONTROL.ESIM',
    excursion: 'CONTENT_CONTROL.EXCURSION',
  };

  return keys[value.toLowerCase()] ?? null;
}

export function mapVendorServiceOptionToCategory(
  option: VendorServiceOption,
): ContentControlSidebarCategory {
  return {
    id: option.value,
    label: option.label,
    icon: resolveVendorServiceIcon(option.value),
  };
}
