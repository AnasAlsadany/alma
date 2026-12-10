import { SeatMap } from '../../services/models/flight-details.model';
import { SeatStatus } from 'src/app/feature/booking-trip/shared/business/seat-map/seat-map.component';

export interface FlightSeatMapLayout {
  rows: number;
  cols: number;
  aisleIndex: number;
}

const DEFAULT_LAYOUT: FlightSeatMapLayout = {
  rows: 9,
  cols: 6,
  aisleIndex: 3
};

export function toSeatStatusMap(seatMap: SeatMap | null | undefined): Record<string, SeatStatus> {
  if (!seatMap?.seats) {
    return {};
  }
  const seatData: Record<string, SeatStatus> = {};
  const prices = seatMap.seat_prices;
  const windowPrice = prices?.window || 100;
  const aislePrice = prices?.aisle || 200;

  seatMap.seats.forEach((seat) => {
    const key = `${seat.row}${seat.letter}`;
    if (seat.status === 'booked' || seat.status === 'reserved') {
      seatData[key] = 'booked';
      return;
    }
    if (seat.status === 'hold') {
      seatData[key] = 'exit';
      return;
    }
    if (seat.price && seat.price > 0) {
      seatData[key] = seat.price <= windowPrice ? 'price1' : 'price2';
      return;
    }
    seatData[key] = 'free';
  });

  return seatData;
}

export function toSeatMapLayout(seatMap: SeatMap | null | undefined): FlightSeatMapLayout {
  if (!seatMap?.layout) {
    return DEFAULT_LAYOUT;
  }
  const seatsPerRow = seatMap.layout.seats_per_row || DEFAULT_LAYOUT.cols;
  return {
    rows: seatMap.layout.total_rows || DEFAULT_LAYOUT.rows,
    cols: seatsPerRow,
    aisleIndex: Math.floor(seatsPerRow / 2) + 1
  };
}
