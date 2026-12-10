import type { OfflineLookupItem } from '../services/models/offline-bookings.model';
import { lookupItemLabel } from './mappers/offline-booking-payload.mapper';

export interface ExcursionSeatCell {
  id: number;
  label: string;
  row: string;
  number: number;
  booked: boolean;
  seatType: string;
  price: number | null;
  currency: string;
  isWheelchair: boolean;
}

export interface ExcursionSeatRow {
  row: string;
  seats: ExcursionSeatCell[];
}

export function buildExcursionCinemaRows(seats: OfflineLookupItem[]): ExcursionSeatRow[] {
  const cells = seats
    .map(toSeatCell)
    .filter((seat): seat is ExcursionSeatCell => seat != null);

  const byRow = new Map<string, ExcursionSeatCell[]>();
  for (const seat of cells) {
    const list = byRow.get(seat.row) ?? [];
    list.push(seat);
    byRow.set(seat.row, list);
  }

  return [...byRow.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([row, rowSeats]) => ({
      row,
      seats: rowSeats.sort((a, b) => a.number - b.number || a.label.localeCompare(b.label)),
    }));
}

export function formatSeatSelectionLabel(seat: Pick<ExcursionSeatCell, 'label' | 'seatType'>): string {
  const type = seat.seatType?.trim();
  return type ? `${seat.label} (${formatSeatType(type)})` : seat.label;
}

export function formatSeatType(seatType: string): string {
  return seatType
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function toSeatCell(item: OfflineLookupItem): ExcursionSeatCell | null {
  const id = Number(item.id);
  if (!Number.isFinite(id) || id <= 0) {
    return null;
  }

  const label = lookupItemLabel(item);
  const seatType = String(item.seat_type ?? '').trim().toLowerCase();
  const parsed =
    parseRowCol(item.row_label ?? item.row, item.number ?? item.column ?? item.seat) ??
    parseSeatLabel(item.seat_code || label);

  const price = Number(item.price);
  return {
    id,
    label: item.seat_code?.trim() || label || (parsed ? `${parsed.row}${parsed.number}` : String(id)),
    row: parsed?.row ?? (String(item.row_label ?? item.row ?? '•').trim().toUpperCase() || '•'),
    number: parsed?.number ?? id,
    booked: isSeatBooked(item),
    seatType,
    price: Number.isFinite(price) ? price : null,
    currency: String(item.currency ?? 'SAR').trim() || 'SAR',
    isWheelchair: seatType.includes('wheelchair'),
  };
}

function parseRowCol(
  row: string | number | undefined,
  col: string | number | undefined,
): { row: string; number: number } | null {
  if (row == null || col == null || col === '') {
    return null;
  }
  const rowLetter = String(row).trim().toUpperCase();
  const colNumber = Number(col);
  if (!/^[A-Z]$/.test(rowLetter) || !Number.isFinite(colNumber) || colNumber < 1) {
    return null;
  }
  return { row: rowLetter, number: colNumber };
}

function parseSeatLabel(label: string): { row: string; number: number } | null {
  const match = String(label || '')
    .trim()
    .toUpperCase()
    .match(/^([A-Z])\s*-?\s*(\d{1,2})$/);
  if (!match) {
    return null;
  }
  return { row: match[1], number: Number(match[2]) };
}

export function isSeatBooked(item: OfflineLookupItem): boolean {
  const available = (item as { is_available?: unknown }).is_available;
  if (available === false || available === 0 || available === '0') {
    return true;
  }
  if (available === true || available === 1 || available === '1') {
    return false;
  }

  const raw = String(item.status ?? (item as { availability?: unknown }).availability ?? '')
    .trim()
    .toLowerCase();

  if (raw === 'available' || raw === 'free' || raw === 'open') {
    return false;
  }

  return (
    raw === 'booked' ||
    raw === 'occupied' ||
    raw === 'unavailable' ||
    raw === 'sold' ||
    raw === 'reserved' ||
    raw === 'blocked'
  );
}
