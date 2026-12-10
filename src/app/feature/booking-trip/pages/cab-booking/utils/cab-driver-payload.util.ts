import type { CabDriverDetails } from '../services/state/cab-search.store';

const DRIVER_TITLE_LABELS: Record<string, string> = {
  mr: 'Mr',
  mrs: 'Mrs',
  ms: 'Ms',
  dr: 'Dr',
};

/** City keys from driver form → API `driver_issuing_country` label. */
const LICENSE_ISSUED_BY_LABELS: Record<string, string> = {
  riyadh: 'Riyadh',
  jeddah: 'Jeddah',
  dammam: 'Dammam',
  makkah: 'Makkah',
  medina: 'Medina',
  khobar: 'Khobar',
  taif: 'Taif',
  abha: 'Abha',
};

export function isCabDriverDetailsComplete(
  details: CabDriverDetails | null | undefined,
): boolean {
  if (!details) return false;

  const required = [
    details.firstName,
    details.middleName,
    details.lastName,
    details.workEmail,
    details.mobileNumber,
    details.licenseIssuedBy,
    details.title,
  ];

  return required.every((v) => typeof v === 'string' && v.trim().length > 0);
}

export function mapCabDriverDetailsToApiPayload(
  details: CabDriverDetails | null | undefined,
): Record<string, string> | null {
  if (!isCabDriverDetailsComplete(details)) {
    return null;
  }

  const d = details as CabDriverDetails;

  return {
    driver_title: mapDriverTitle(d.title),
    driver_first_name: d.firstName.trim(),
    driver_middle_name: d.middleName.trim(),
    driver_last_name: d.lastName.trim(),
    driver_email: d.workEmail.trim(),
    driver_mobile: normalizeDriverMobile(d.mobileNumber),
    driver_issuing_country: resolveLicenseIssuedByLabel(d.licenseIssuedBy),
    driver_document_type: 'passport',
    driver_document_number: '000000000',
    driver_document_expiry: '2030-01-01',
    driver_dob: '1990-01-01',
    driver_nationality: 'Saudi',
    driver_country_of_residence: 'Saudi Arabia',
  };
}

function mapDriverTitle(title: string): string {
  const key = title.trim().toLowerCase();
  return DRIVER_TITLE_LABELS[key] ?? title.trim();
}

function resolveLicenseIssuedByLabel(value: string): string {
  const key = value.trim().toLowerCase();
  return LICENSE_ISSUED_BY_LABELS[key] ?? value.trim();
}

function normalizeDriverMobile(mobile: string): string {
  return mobile.replace(/\s+/g, '').trim();
}
