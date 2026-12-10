import type {
  TravelerDetailsItem,
  TravelerFormItem,
  TravelerResponse,
  TravelerCountryRef,
} from '../../pages/hotel-booking/services/models/hotel-travelers-details.model';

type MaybeCountry = string | TravelerCountryRef | null | undefined;

/** Extracts a display/value string from API country fields that may be plain strings or objects. */
export function resolveTravelerCountryLabel(value: MaybeCountry): string {
  if (value == null) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object') {
    return String(value.name ?? value.iso_code ?? '').trim();
  }
  return '';
}

function parseTravelerDate(value: unknown): string {
  if (value == null || value === '') return '';
  if (value instanceof Date && !isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  const str = String(value).trim();
  if (!str) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  return isNaN(parsed.getTime()) ? str : parsed.toISOString().slice(0, 10);
}

function splitDisplayName(name: string | null | undefined): { first: string; last: string } {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return { first: '', last: '' };
  if (parts.length === 1) return { first: parts[0], last: '' };
  return { first: parts[0], last: parts.slice(1).join(' ') };
}

export function mapApiTravelerToFormItem(item: TravelerDetailsItem): TravelerFormItem {
  const d = item.data ?? {};
  const identityType = String(d.identity_type ?? 'passport').toLowerCase();
  const docType: 'passport' | 'iqama' =
    identityType === 'iqama' || identityType === 'national_id' ? 'iqama' : 'passport';

  const nationality =
    resolveTravelerCountryLabel(d.nationality as MaybeCountry) ||
    resolveTravelerCountryLabel((d as { nationality_name?: string }).nationality_name);

  const countryOfResidence =
    resolveTravelerCountryLabel((d as { country_of_residence?: MaybeCountry }).country_of_residence) ||
    resolveTravelerCountryLabel(d.nationality as MaybeCountry);

  const issuingCountry =
    resolveTravelerCountryLabel(d.identity_issuing_country as MaybeCountry) ||
    resolveTravelerCountryLabel((d as { passport_issuing_country?: MaybeCountry }).passport_issuing_country) ||
    resolveTravelerCountryLabel((d as { issuing_country?: MaybeCountry }).issuing_country);

  const documentNumber =
    d.identity_number ??
    (d as { passport_number?: string }).passport_number ??
    (d as { document_number?: string }).document_number ??
    '';

  const fromName = splitDisplayName(item.name);

  return {
    id: item.id,
    title: d.title ?? '',
    first_name: d.first_name ?? fromName.first,
    middle_name: d.middle_name ?? '',
    last_name: d.last_name ?? fromName.last,
    document_type: docType,
    document_number: String(documentNumber),
    document_issuing_country: issuingCountry,
    document_expiration_date: parseTravelerDate(
      d.identity_expiry_date ??
        (d as { passport_expiry_date?: string }).passport_expiry_date ??
        (d as { document_expiration_date?: string }).document_expiration_date,
    ),
    document_issue_date: parseTravelerDate(
      d.identity_issue_date ??
        (d as { passport_issue_date?: string }).passport_issue_date ??
        (d as { document_issue_date?: string }).document_issue_date,
    ),
    date_of_birth: parseTravelerDate(d.date_of_birth),
    nationality,
    country_of_residence: countryOfResidence,
    mobile_number: d.mobile_number ?? '',
    email: d.email ?? item.email ?? '',
    type: item.type,
  };
}

export function isTravelerDetailsResponseOk(
  res: TravelerResponse | { status?: boolean; success?: boolean } | null | undefined,
): boolean {
  if (!res) return false;
  return res.success === true || (res as { status?: boolean }).status === true;
}

export function mapApiTravelersResponseToFormItems(
  res: TravelerResponse & { status?: boolean },
): TravelerFormItem[] {
  if (!isTravelerDetailsResponseOk(res) || !Array.isArray(res.data?.travelers)) {
    return [];
  }
  return res.data.travelers.map(mapApiTravelerToFormItem);
}
