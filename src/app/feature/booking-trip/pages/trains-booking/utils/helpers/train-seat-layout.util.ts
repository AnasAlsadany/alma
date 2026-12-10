import { TrainTripDetails } from '../../services/models/train.model';

export type TrainSeatMapSeat = NonNullable<
  TrainTripDetails['seat_map']
>['seats'][number];

export interface TrainSeatUi {
  id: number;
  label: string;
  price: number;
  status: 'booked' | 'free' | 'hidden';
}

export interface TrainSeatRowVm {
  rowId: number;
  seats: TrainSeatUi[];
}

function hiddenSeat(): TrainSeatUi {
  return { id: -1, label: '', price: 0, status: 'hidden' };
}

function parseRowFromSeatLabel(label: string): number {
  const m = /^(\d+)/.exec(label.trim());
  if (m) {
    return parseInt(m[1], 10);
  }
  const digits = label.replace(/\D/g, '');
  const n = parseInt(digits, 10);
  return Number.isFinite(n) ? n : 0;
}

function mapStatus(s: TrainSeatMapSeat['status']): 'booked' | 'free' {
  return s === 'available' ? 'free' : 'booked';
}

function padRowForTemplate(rowSeats: TrainSeatUi[]): TrainSeatUi[] {
  if (rowSeats.length === 0) {
    return [];
  }
  if (rowSeats.length === 1) {
    return [rowSeats[0], hiddenSeat(), hiddenSeat()];
  }
  if (rowSeats.length === 2) {
    return [rowSeats[0], rowSeats[1], hiddenSeat()];
  }
  return [rowSeats[0], rowSeats[1], rowSeats[2]];
}

/** Grid layout only; seat data stays API-shaped upstream. */
export function buildSeatRowsForTemplate(
  seats: TrainSeatMapSeat[] | null | undefined,
): TrainSeatRowVm[] {
  if (!seats?.length) {
    return [];
  }
  const byRow = new Map<number, Array<{ ui: TrainSeatUi; sortKey: string }>>();
  for (const s of seats) {
    const rowNum =
      s.row != null && s.row > 0 ? s.row : parseRowFromSeatLabel(s.seat_number);
    const sortKey = (s.letter ?? s.seat_number).trim();
    const ui: TrainSeatUi = {
      id: s.id,
      label: s.seat_number,
      price: s.price ?? 0,
      status: mapStatus(s.status),
    };
    const list = byRow.get(rowNum) ?? [];
    list.push({ ui, sortKey });
    byRow.set(rowNum, list);
  }
  const sortedRows = [...byRow.entries()].sort((a, b) => b[0] - a[0]);
  return sortedRows.map(([rowId, rowItems]) => {
    rowItems.sort((a, b) =>
      a.sortKey.localeCompare(b.sortKey, undefined, { numeric: true }),
    );
    const rowSeats = rowItems.map((x) => x.ui);
    return { rowId, seats: padRowForTemplate(rowSeats) };
  });
}
