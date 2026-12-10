import { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import { TravelerDetailsItem } from '../../../hotel-booking/services/models/hotel-travelers-details.model';
import { TrainTravelersData } from '../../services/models/train.model';

export function trainTravelerDataToDetailsItem(t: TrainTravelersData): TravelerDetailsItem {
  const rawType = String(t.type ?? '').toLowerCase();
  const type: 'user' | 'family_member' =
    rawType === 'family_member' || rawType.includes('family') ? 'family_member' : 'user';
  const parts = (t.name ?? '').trim().split(/\s+/).filter(Boolean);
  const first_name = parts[0] ?? '';
  const last_name = parts.slice(1).join(' ');

  return {
    id: t.id,
    type,
    name: t.name,
    email: t.email,
    has_complete_profile: true,
    data: {
      first_name,
      last_name,
      email: t.email,
      mobile_number: t.phone,
    },
  };
}

export function trainTravelerDataToHotelTraveler(t: TrainTravelersData): Traveler {
  const item = trainTravelerDataToDetailsItem(t);
  return {
    id: item.id,
    name: item.name ?? '',
    email: item.email ?? '',
    phone: t.phone,
    type: item.type,
    has_complete_profile: Boolean(item.has_complete_profile),
    data: item.data as Record<string, unknown>,
    displayName: item.name,
  };
}
