import type { GroundDetailItem } from '../allbooking-shared/allbooking-ground-items.util';
import type {
  BookingDetailsGroundTravellerView,
  BookingDetailsPrimaryTravellerView,
} from '../../models/booking-details.view-model';

/** Normalized person shape from any booking details API (hotel, train, flight, cruise, cab). */
export interface BookingDetailsPersonInput {
  readonly id?: number;
  readonly display_name?: string | null;
  readonly full_name?: string | null;
  readonly name?: string | null;
  readonly user_name?: string | null;
  readonly first_name?: string | null;
  readonly middle_name?: string | null;
  readonly last_name?: string | null;
  readonly title?: string | null;
  readonly traveler_type?: string | null;
  readonly passenger_type?: string | null;
  readonly email?: string | null;
  readonly mobile_number?: string | null;
  readonly nationality?: string | null;
  readonly identity?: {
    readonly type?: string;
    readonly number?: string;
  } | null;
  readonly is_lead_passenger?: boolean;
}

export interface BookingDetailsTravelersPageFields {
  readonly traveler_name: string;
  readonly role: string;
  readonly _travellers: BookingDetailsGroundTravellerView[];
  readonly _primaryTraveller?: BookingDetailsPrimaryTravellerView;
  readonly _additionalTravellers: string[];
}

export function formatPersonDisplayName(person: BookingDetailsPersonInput): string {
  const displayName = person.display_name?.trim();
  if (displayName) {
    return displayName;
  }

  const fullName = person.full_name?.trim();
  if (fullName) {
    return fullName;
  }

  const named = person.name?.trim() || person.user_name?.trim();
  if (named) {
    return named;
  }

  const title = person.title?.trim();
  const parts = [person.first_name, person.middle_name, person.last_name].filter(Boolean);
  const name = parts.join(' ').trim();

  if (title && name) {
    return `${title} ${name}`.trim();
  }

  return name;
}

function formatTravelerTypeLabel(
  travelerType: string | null | undefined,
): string {
  if (!travelerType?.trim()) {
    return '';
  }
  return travelerType
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatPersonRole(person: BookingDetailsPersonInput): string {
  return (
    formatTravelerTypeLabel(person.passenger_type) ||
    formatTravelerTypeLabel(person.traveler_type) ||
    person.title?.trim() ||
    ''
  );
}

export function mapPersonToView(
  person: BookingDetailsPersonInput,
  index: number,
): BookingDetailsGroundTravellerView {
  return {
    id: person.id ?? index,
    displayName: formatPersonDisplayName(person),
    role: formatPersonRole(person),
    email: person.email?.trim() ?? '',
    nationality: person.nationality?.trim() ?? '',
    documentType: person.identity?.type?.trim() ?? '',
    documentNumber: person.identity?.number?.trim() ?? '',
  };
}

function orderPeopleWithLeadFirst(
  people: readonly BookingDetailsPersonInput[],
): BookingDetailsPersonInput[] {
  const leadIndex = people.findIndex((person) => person.is_lead_passenger === true);

  if (leadIndex <= 0) {
    return [...people];
  }

  const lead = people[leadIndex];
  const rest = people.filter((_, index) => index !== leadIndex);
  return [lead, ...rest];
}

export function mapTravelersToPageFields(
  people: readonly BookingDetailsPersonInput[] | undefined,
  fallbackName?: string,
): BookingDetailsTravelersPageFields {
  const ordered = orderPeopleWithLeadFirst(people ?? []);
  const views = ordered.map((person, index) => mapPersonToView(person, index));
  const lead = views[0];
  const travelerName = lead?.displayName || fallbackName?.trim() || '';

  return {
    traveler_name: travelerName,
    role: lead?.role ?? '',
    _travellers: views,
    _primaryTraveller: lead
      ? { name: lead.displayName, role: lead.role ?? '' }
      : travelerName
        ? { name: travelerName, role: '' }
        : undefined,
    _additionalTravellers: views.slice(1).map((traveller) => traveller.displayName),
  };
}

/** @deprecated Use mapTravelersToPageFields — kept for existing hotel imports. */
export const mapHotelTravelersToPageFields = mapTravelersToPageFields;

export function mapTravelersToPageFieldsFromNames(
  names: readonly string[],
): BookingDetailsTravelersPageFields {
  const people: BookingDetailsPersonInput[] = names.map((name, index) => ({
    id: index,
    display_name: name,
  }));
  return mapTravelersToPageFields(people);
}

/** Traveller-2, Traveller-3, … for `app-ground-service-details-card` items. */
export function buildGroundTravellerDetailItems(
  booking: Record<string, unknown>,
): GroundDetailItem[] {
  const travellers = booking['_travellers'] as
    | BookingDetailsGroundTravellerView[]
    | undefined;

  if (Array.isArray(travellers) && travellers.length > 1) {
    return travellers.slice(1).map((traveller, index) => ({
      label: `GROUND_SERVICE.TRAVELLER_${index + 2}`,
      value: traveller.displayName,
    }));
  }

  const legacyNames = booking['_additionalTravellers'];
  if (!Array.isArray(legacyNames)) {
    return [];
  }

  return legacyNames.map((name, index) => ({
    label: `GROUND_SERVICE.TRAVELLER_${index + 2}`,
    value: String(name),
  }));
}
