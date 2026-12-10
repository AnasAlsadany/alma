import { TrainTripDetails, TrainTripPolicy } from '../../services/models/train.model';
import { buildTrainTripCardPolicy } from '../helpers/train-policy.util';

function toIsoTimePart(timeStr: string): string {
  const t = timeStr.trim();
  if (!t) {
    return '00:00:00';
  }
  const parts = t.split(':').map((p) => p.padStart(2, '0'));
  if (parts.length === 1) {
    return `${parts[0]}:00:00`;
  }
  if (parts.length === 2) {
    return `${parts[0]}:${parts[1]}:00`;
  }
  return `${parts[0]}:${parts[1]}:${parts[2]}`;
}

function parseLegDateTimes(leg: TrainTripDetails): { dep: Date; arr: Date } {
  const datePart = (leg.available_from || '').trim().slice(0, 10);
  const base = /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : '1970-01-01';
  const dep = new Date(`${base}T${toIsoTimePart(leg.departure_time)}`);
  let arr = new Date(`${base}T${toIsoTimePart(leg.arrival_time)}`);
  if (Number.isNaN(dep.getTime())) {
    const now = new Date();
    return { dep: now, arr: now };
  }
  if (Number.isNaN(arr.getTime())) {
    return { dep, arr: dep };
  }
  if (arr < dep) {
    const next = new Date(dep);
    next.setDate(next.getDate() + 1);
    const y = next.getFullYear();
    const m = String(next.getMonth() + 1).padStart(2, '0');
    const day = String(next.getDate()).padStart(2, '0');
    arr = new Date(`${y}-${m}-${day}T${toIsoTimePart(leg.arrival_time)}`);
  }
  return { dep, arr };
}

/** Shape expected by shared `TripDetailsCard` (train-owned). */
export function trainTripDetailsToCardVm(
  leg: TrainTripDetails,
  tripPolicy?: TrainTripPolicy | null,
): Record<string, unknown> {
  const { dep, arr } = parseLegDateTimes(leg);
  const segmentFallback =
    leg.in_policy ?? leg.policy_status?.in_policy ?? null;
  const policy = buildTrainTripCardPolicy(leg.id, tripPolicy ?? leg.policy, segmentFallback);
  const fmtTime = (d: Date) =>
    d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  const fmtDate = (d: Date) =>
    d.toLocaleDateString(undefined, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const refundable = Boolean(leg.refundable);

  return {
    refundable,
    airline: { name: leg.operator?.name ?? '' },
    flightNumber: leg.train_number,
    logoUrl: leg.operator?.logo_url ?? './assets/FakeImage/Trains.svg',
    date: fmtDate(dep),
    departure: {
      city: leg.from_station.name,
      time: fmtTime(dep),
      date: dep,
      location: {
        city: leg.from_station.name,
        code: leg.from_station.code,
        airportName: leg.from_station.full_name ?? leg.from_station.name,
        terminal: '',
      },
    },
    arrival: {
      city: leg.to_station.name,
      time: fmtTime(arr),
      date: arr,
      location: {
        city: leg.to_station.name,
        code: leg.to_station.code,
        airportName: leg.to_station.full_name ?? leg.to_station.name,
        terminal: '',
      },
      airportCode: leg.to_station.code,
    },
    duration: `${leg.duration_minutes} min`,
    type: leg.stops_text || 'Non Stop',
    policy,
    status: {
      isRefundable: refundable,
      inPolicy: policy?.is_in_policy ?? false,
    },
  };
}
