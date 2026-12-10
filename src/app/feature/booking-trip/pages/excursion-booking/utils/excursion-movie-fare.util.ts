import type {
  ExcursionBaseFare,
  ExcursionDiscount,
  ExcursionOtherService,
} from '../services/excursion-booking.service';
import type {
  ExcursionMovieFareMeal,
  ExcursionMovieFarePreview,
  ExcursionMovieFareSeat,
} from '../data-access/models/excursion-fare.model';
import { asArray, asRecord } from './excursion.util';

const DEFAULT_CURRENCY = 'SAR';

/** Snapshot of movie fare kept across soft-nav and hard refresh. */
export interface MovieFareSnapshot {
  baseFare: ExcursionBaseFare;
  baseFareParams: Record<string, unknown>;
  otherServices: ExcursionOtherService[];
  discounts: ExcursionDiscount;
  /** Server total. When omitted the card falls back to summing the rows. */
  totalCost?: number;
  currency?: string;
}

/** Other-service rows for the movie fare card (amounts may be 0). */
export function buildMovieOtherServices(
  mealsTotal = 0,
  taxesFees = 0,
  platformFee = 0,
): ExcursionOtherService[] {
  return [
    { name: 'MOVIE_SEAT_MEAL.FOOD_AND_BEVERAGE', amount: mealsTotal },
    { name: 'TAXES_FEES', amount: taxesFees },
    { name: 'PLATFORM_FEES', amount: platformFee },
  ];
}

export function emptyMovieFareSnapshot(travelerCount = 1): MovieFareSnapshot {
  return {
    baseFare: { 'MOVIE_SEAT_MEAL.ADULTS': 0 },
    baseFareParams: { count: travelerCount || 1 },
    otherServices: buildMovieOtherServices(),
    discounts: { percentage: 0, amount: 0 },
    totalCost: 0,
    currency: DEFAULT_CURRENCY,
  };
}

/**
 * `POST /api/excursion/fare-preview` is the only source of movie pricing, so
 * every amount here comes straight from the payload — nothing is recomputed.
 */
export function normalizeMovieFarePreview(
  raw: Record<string, unknown> | null | undefined,
): ExcursionMovieFarePreview {
  const data = asRecord(raw?.['pricing'] ?? raw);
  const movie = asRecord(data['movie']);
  const showtimeId = num(movie['showtime_id']);

  return {
    adults: num(data['adults']),
    children: num(data['children']),
    base_fare: num(data['base_fare']),
    seats_total: num(data['seats_total']),
    fnb_total: num(data['fnb_total']),
    taxes_fees: num(data['taxes_fees']),
    platform_fee: num(data['platform_fee']),
    insurance_amount: num(data['insurance_amount']),
    discount_amount: num(
      data['discount_amount'] ?? data['gift_voucher_discount'],
    ),
    discount_percentage: num(data['discount_percentage']),
    total_amount: num(data['total_amount']),
    currency: text(data['currency'], DEFAULT_CURRENCY),
    movie: showtimeId
      ? {
          showtime_id: showtimeId,
          seats: normalizeFareSeats(movie['seats']),
          meals: normalizeFareMeals(movie['meals']),
        }
      : null,
  };
}

/**
 * Tickets sit in the base fare row and F&B / taxes / platform fee in other
 * services, which keeps the same layout the movie card had before while the
 * numbers now come from the server.
 */
export function mapMovieFarePreviewToSnapshot(
  fare: ExcursionMovieFarePreview,
): MovieFareSnapshot {
  // `base_fare` bundles tickets and meals, so tickets alone need the difference
  // when the server omits `seats_total`.
  const seatsTotal =
    fare.seats_total || Math.max(fare.base_fare - fare.fnb_total, 0);
  const otherServices = buildMovieOtherServices(
    fare.fnb_total,
    fare.taxes_fees,
    fare.platform_fee,
  );
  if (fare.insurance_amount) {
    otherServices.push({
      name: 'HOTEL_BOOKING.INSURANCE',
      amount: fare.insurance_amount,
    });
  }

  return {
    baseFare: { 'MOVIE_SEAT_MEAL.ADULTS': seatsTotal },
    baseFareParams: { count: resolveTicketCount(fare) },
    otherServices,
    discounts: {
      percentage: fare.discount_percentage,
      amount: fare.discount_amount,
    },
    totalCost: fare.total_amount,
    currency: fare.currency || DEFAULT_CURRENCY,
  };
}

function resolveTicketCount(fare: ExcursionMovieFarePreview): number {
  return fare.adults || fare.movie?.seats.length || 1;
}

function normalizeFareSeats(raw: unknown): ExcursionMovieFareSeat[] {
  return asArray(raw)
    .map((item) => {
      const seat = asRecord(item);
      return {
        id: num(seat['id']),
        code: text(seat['code']),
        price: num(seat['price']),
      };
    })
    .filter((seat) => seat.id > 0);
}

function normalizeFareMeals(raw: unknown): ExcursionMovieFareMeal[] {
  return asArray(raw)
    .map((item) => {
      const meal = asRecord(item);
      return {
        item_id: num(meal['item_id']),
        qty: num(meal['qty']),
        line_total: num(meal['line_total']),
      };
    })
    .filter((meal) => meal.item_id > 0);
}

function num(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function text(value: unknown, fallback = ''): string {
  return value == null ? fallback : String(value).trim() || fallback;
}
