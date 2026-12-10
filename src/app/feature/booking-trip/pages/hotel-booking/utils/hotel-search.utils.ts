
export interface RoomGuestCounts {
  rooms: number;
  adults: number;
  children: number;
  infants: number;
}

const ROOM_GUEST_REGEX = {
  room: /(\d+)\s*Room/i,
  adult: /(\d+)\s*Adult/i,
  child: /(\d+)\s*(?:Child|Children)/i,
  infant: /(\d+)\s*Infant/i,
  guest: /(\d+)\s+Guest/i,
} as const;

const DAY_NAMES_FULL = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
] as const;

const DAY_NAMES_SHORT = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
] as const;

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;


export function parseRoomAndGuest(value: string): RoomGuestCounts {
  const result: RoomGuestCounts = { rooms: 1, adults: 1, children: 0, infants: 0 };
  if (!value) return result;

  const guestMatch = value.match(ROOM_GUEST_REGEX.guest);
  if (guestMatch) {
    result.adults = parseInt(guestMatch[1], 10);
    result.rooms = Math.ceil(result.adults / 2) || 1;
  }

  const roomMatch = value.match(ROOM_GUEST_REGEX.room);
  const adultMatch = value.match(ROOM_GUEST_REGEX.adult);
  const childMatch = value.match(ROOM_GUEST_REGEX.child);
  const infantMatch = value.match(ROOM_GUEST_REGEX.infant);

  if (roomMatch) result.rooms = parseInt(roomMatch[1], 10);
  if (adultMatch) result.adults = parseInt(adultMatch[1], 10);
  if (childMatch) result.children = parseInt(childMatch[1], 10);
  if (infantMatch) result.infants = parseInt(infantMatch[1], 10);

  return result;
}


export function formatRoomAndGuest(
  rooms?: number,
  adults?: number,
  children?: number,
  infants?: number
): string {
  const r = rooms ?? 1;
  const g = adults ?? 1;
  const c = children ?? 0;
  const i = infants ?? 0;

  const roomText = r === 1 ? '1 Room' : `${r} Rooms`;
  const guestText = g === 1 ? '1 Adult' : `${g} Adults`;
  const childText = c > 0 ? `, ${c} ${c === 1 ? 'Child' : 'Children'}` : '';
  const infantText = i > 0 ? `, ${i} ${i === 1 ? 'Infant' : 'Infants'}` : '';

  return `${roomText}, ${guestText}${childText}${infantText}`;
}

export function toISODateString(value: Date | string | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


export function normalizeTravelerIds(val: unknown): (string | number)[] {
  if (Array.isArray(val)) return val;
  if (val == null || val === '') return [];
  return [val as string | number];
}

export function getDayName(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  return DAY_NAMES_FULL[date.getDay()];
}

export function getDayNameShort(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  return DAY_NAMES_SHORT[date.getDay()];
}


export function formatDateShort(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return '';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return '';
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear().toString().slice(-2);
  return `${day} ${month}'${year}`;
}


export function formatDateForSearchBar(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return 'Select';
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (isNaN(date.getTime())) return 'Select';
  const days = DAY_NAMES_SHORT;
  const months = MONTH_NAMES;
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
