import { TrainBookingDraftSegment } from '../../services/state/train-booking.state';
import { TrainTripDetails } from '../../services/models/train.model';

export function trainConfirmationSegmentPrefix(
  segmentIndex: number,
  legs: TrainTripDetails[],
  translate: (key: string, params?: Record<string, unknown>) => string,
): string {
  const total = legs.length;
  if (total <= 1) {
    return '';
  }
  const tripType = legs[0]?.trip_type;
  if (tripType === 'multi_city') {
    return `${translate('TRAIN_BOOKING.SEGMENT_LEG', { index: segmentIndex + 1 })} — `;
  }
  if (total === 2 && segmentIndex === 0) {
    return `${translate('TRAIN_BOOKING.DEPARTURE_INFORMATION')} — `;
  }
  if (total === 2 && segmentIndex === 1) {
    return `${translate('FLIGHT_BOOKING.RETURN')} — `;
  }
  return `${translate('TRAIN_BOOKING.SEGMENT_LEG', { index: segmentIndex + 1 })} — `;
}

/**
 * One readable line per segment: seats + meals from draft, resolved with cached trip details.
 */
export function buildTrainConfirmationSeatMealSummary(
  segments: TrainBookingDraftSegment[],
  legs: TrainTripDetails[],
  tripById: Map<number, TrainTripDetails>,
  translate: (key: string, params?: Record<string, unknown>) => string,
): string {
  const lines: string[] = [];
  const seatLbl = translate('FLIGHT_BOOKING.SEAT');
  const mealLbl = translate('TRAIN_BOOKING.MEAL');

  segments.forEach((seg, si) => {
    const leg =
      tripById.get(seg.train_trip_id) ??
      legs.find((l) => l.id === seg.train_trip_id) ??
      null;
    const prefix = trainConfirmationSegmentPrefix(si, legs, translate);
    const seats = leg?.seat_map?.seats ?? [];
    const mealOpts = leg?.meal_options ?? [];

    const seatParts: string[] = [];
    const mealParts: string[] = [];

    for (const t of seg.travelers ?? []) {
      const sid = t.seat?.seat_id;
      if (sid != null) {
        const seat = seats.find((s) => s.id === sid);
        seatParts.push(
          `${seatLbl} ${t.traveler_index + 1}: ${seat?.seat_number ?? sid}`,
        );
      }
      const meals = t.meals ?? [];
      for (const m of meals) {
        if ((m.units ?? 0) <= 0) {
          continue;
        }
        const opt = mealOpts.find((o) => o.id === m.meal_option_id);
        mealParts.push(
          `${mealLbl} ${t.traveler_index + 1}: ${opt?.meal_type ?? m.meal_option_id} ×${m.units}`,
        );
      }
    }

    const chunk = [...seatParts, ...mealParts].join('; ');
    if (chunk) {
      lines.push(`${prefix}${chunk}`);
    }
  });

  if (!lines.length) {
    return '—';
  }
  return lines.join(' | ');
}

export function travelerNamesFromDraft(
  travelerRefs: Array<{ traveler_id: number }>,
  resolveName: (id: number) => string | null,
): string {
  const names = travelerRefs
    .map((r) => resolveName(r.traveler_id))
    .filter((n): n is string => Boolean(n && n.trim()));
  return names.length ? names.join(', ') : '';
}
