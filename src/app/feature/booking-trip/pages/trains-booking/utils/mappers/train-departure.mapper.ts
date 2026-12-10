import { TrainTrip, TrainTripPolicy } from '../../services/models/train.model';
import { resolveTrainLegInPolicy } from '../helpers/train-policy.util';

export interface TrainDepartureCardVm {
  segmentId: number;
  legIndex: number;
  legCount: number;
  segmentLabelKey: string | null;
  operatorLogo: string | null;
  trainNumber: string;
  price: number;
  currency: string;
  /** When API omits policy, null = hide badge */
  inPolicy: boolean | null;
  routeFrom: string;
  routeTo: string;
  arrivalStationCode: string;
  departure: { city: string; date: Date; timeLabel: string };
  arrival: { city: string; date: Date; timeLabel: string };
  refundable: boolean;
}

function parseTimeToLabel(time: string | undefined): string {
  if (!time?.trim()) return '';
  const m = time.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return '';
  const hh = m[1].padStart(2, '0');
  const mm = m[2];
  return `${hh}:${mm}`;
}

function combineDateAndTime(
  dateYmd: string | undefined,
  timeHm: string | undefined,
): { date: Date; timeLabel: string } {
  const timeLabel = parseTimeToLabel(timeHm);
  if (dateYmd?.trim()) {
    const dOnly = new Date(`${dateYmd.trim()}T12:00:00`);
    if (!Number.isNaN(dOnly.getTime())) {
      return { date: dOnly, timeLabel };
    }
  }
  if (timeHm?.trim()) {
    const d = new Date(timeHm);
    if (!Number.isNaN(d.getTime())) {
      return {
        date: d,
        timeLabel: timeLabel || d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      };
    }
  }
  return { date: new Date(), timeLabel };
}

/**
 * Build one departure card VM per flattened leg (round-trip, multi-city, or segments[]).
 */
export function toTrainDepartureCardVm(
  segment: TrainTrip,
  index: number,
  total: number,
  tripPolicy?: TrainTripPolicy | null,
): TrainDepartureCardVm {
   const dep = combineDateAndTime(segment.available_from, segment.departure_time);
  const arr = combineDateAndTime(segment.available_to, segment.arrival_time);

  let segmentLabelKey: string | null = null;
  if (total > 1) {
    if (index === 0) {
      segmentLabelKey = 'TRAIN_BOOKING.DEPARTURE_INFORMATION';
    } else if (index === total - 1 && total === 2) {
      segmentLabelKey = 'FLIGHT_BOOKING.RETURN';
    } else {
      segmentLabelKey = 'TRAIN_BOOKING.TRAIN_DETAILS';
    }
  }

  const fromCity =
    segment.from_station?.full_name?.trim() ||
    segment.from_station?.name ||
    '';
  const toCity =
    segment.to_station?.full_name?.trim() ||
    segment.to_station?.name ||
    '';

  const segmentFallback =
    segment.in_policy ?? segment.policy_status?.in_policy ?? null;
  const inPolicy = resolveTrainLegInPolicy(
    segment.id,
    tripPolicy,
    segmentFallback,
  );

  return {
    segmentId: segment.id,
    legIndex: index,
    legCount: total,
    segmentLabelKey,
    operatorLogo: segment.operator?.logo_url ?? null,
    trainNumber: segment.train_number || segment.train_name || '',
    price: segment.price ?? 0,
    currency: segment.currency || 'SAR',
    inPolicy,
    routeFrom: fromCity,
    routeTo: toCity,
    arrivalStationCode: segment.to_station?.code ?? '',
    departure: { city: fromCity, date: dep.date, timeLabel: dep.timeLabel },
    arrival: { city: toCity, date: arr.date, timeLabel: arr.timeLabel },
    refundable: Boolean(segment.refundable),
  };
}
