import { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import {
  TravelerDetailsItem,
  TravelerFormItem,
  mapApiTravelerToFormItem,
} from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import { TravelerData } from '../../services/models/booking.model';
import { TravelersData } from '../../services/models/flight-options.model';

/**
 * Trip-details traveler cards → session `TravelerData` (preserves preferences by traveler id / slot).
 */
export function flightTripDetailsFormItemsToTravelerData(
  items: TravelerFormItem[],
  prevRows: TravelerData[],
  list: TravelersData[],
): TravelerData[] {
  const prevByTravelerId = new Map<number, TravelerData>();
  for (const p of prevRows) {
    if (p.traveler_id != null && p.traveler_id > 0) {
      prevByTravelerId.set(p.traveler_id, p);
    }
  }
  return items.map((item, index) => {
    const tid = item.id > 0 ? item.id : undefined;
    const api = tid ? list.find((t) => t.id === tid) : undefined;
    let prev: TravelerData | undefined;
    if (tid && prevByTravelerId.has(tid)) {
      prev = prevByTravelerId.get(tid);
    }
    if (!prev && index < prevRows.length) {
      const cand = prevRows[index];
      const candId = cand.traveler_id ?? 0;
      if (candId === (tid ?? 0) || (candId === 0 && !tid)) {
        prev = cand;
      }
    }
    const rawType = api ? String(api.type).toLowerCase() : '';
    const traveler_type: 'user' | 'family_member' =
      item.type === 'family_member' || rawType.includes('family')
        ? 'family_member'
        : 'user';
    const type: 'adult' | 'child' | 'infant' = prev?.type ?? 'adult';
    return {
      index,
      type,
      traveler_id: tid,
      traveler_type,
      firstName: item.first_name,
      lastName: item.last_name,
      email: item.email,
      phone: item.mobile_number,
      documentType: item.document_type,
      documentNumber: item.document_number,
      dateOfBirth: item.date_of_birth,
      preferences: prev?.preferences ? { ...prev.preferences } : undefined,
    };
  });
}

export function flightTravelersDataToDetailsItem(t: TravelersData): TravelerDetailsItem {
  const rawType = String(t.type ?? '').toLowerCase();
  const type: 'user' | 'family_member' =
    rawType === 'family_member' || rawType.includes('family') ? 'family_member' : 'user';
  const parts = (t.name ?? '').trim().split(/\s+/).filter(Boolean);
  return {
    id: t.id,
    type,
    name: t.name,
    email: t.email,
    has_complete_profile: true,
    data: {
      first_name: parts[0] ?? '',
      last_name: parts.slice(1).join(' '),
      email: t.email,
      mobile_number: t.phone,
    },
  };
}

export function flightTravelersDataToHotelTraveler(t: TravelersData): Traveler {
  const item = flightTravelersDataToDetailsItem(t);
  return {
    id: item.id,
    name: item.name ?? '',
    email: item.email ?? '',
    phone: t.phone,
    type: item.type,
    has_complete_profile: true,
    data: item.data as Record<string, unknown>,
    displayName: item.name,
  };
}

export function flightTravelerRowToFormItem(row: TravelerData, api: TravelersData | null | undefined): TravelerFormItem {
  if (api) {
    return mapApiTravelerToFormItem(flightTravelersDataToDetailsItem(api));
  }
  return {
    id: row.traveler_id ?? row.index,
    title: '',
    first_name: row.firstName ?? '',
    middle_name: '',
    last_name: row.lastName ?? '',
    document_type: row.documentType === 'iqama' ? 'iqama' : 'passport',
    document_number: row.documentNumber ?? '',
    document_issuing_country: '',
    document_expiration_date: '',
    document_issue_date: '',
    date_of_birth: row.dateOfBirth ?? '',
    nationality: '',
    country_of_residence: '',
    mobile_number: row.phone ?? '',
    email: row.email ?? '',
    type: row.traveler_type === 'family_member' ? 'family_member' : 'user',
  };
}
