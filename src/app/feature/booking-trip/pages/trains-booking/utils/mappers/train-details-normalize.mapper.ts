import {
  TrainPolicyLeg,
  TrainPolicyUserResult,
  TrainSearchType,
  TrainStation,
  TrainTrip,
  TrainTripPolicy,
  TrainUpgradeOption,
  TrainUpgradeOptionFareSummary,
  TrainTripDetails,
  TrainTripDetailsResponse,
} from '../../services/models/train.model';

function str(v: unknown): string {
  if (v == null) return '';
  return String(v);
}

function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function bool(v: unknown): boolean {
  if (typeof v === 'boolean') return v;
  if (v === 1 || v === '1' || str(v).toLowerCase() === 'true') return true;
  return false;
}

function splitDateTime(value: string): { date: string; time: string } {
  const s = value.trim();
  if (!s) return { date: '', time: '00:00' };
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2})/);
  if (iso) {
    return { date: iso[1], time: iso[2] };
  }
  const dOnly = s.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (dOnly) {
    return { date: dOnly[1], time: '00:00' };
  }
  const dt = new Date(s);
  if (!Number.isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    return { date: `${y}-${m}-${day}`, time: `${hh}:${mm}` };
  }
  return { date: '', time: '00:00' };
}

function coerceStation(obj: Record<string, unknown> | null | undefined): TrainStation | null {
  if (!obj || typeof obj !== 'object') return null;
  const name = str(obj['name'] ?? obj['station_name']);
  const code = str(obj['code'] ?? obj['station_code']);
  if (!name && !code) return null;
  return {
    id: num(obj['id'] ?? obj['station_id'], 0),
    name: name || code || '-',
    code: code || '',
    city_id: num(obj['city_id'], 0),
    country_id: num(obj['country_id'], 0),
    full_name: str(obj['full_name'] ?? name) || undefined,
    address: str(obj['address'] ?? obj['line'] ?? obj['station_address']) || undefined
  };
}

function stationFromRow(
  o: Record<string, unknown>,
  nestedKey: string,
  side: 'origin' | 'destination'
): TrainStation {
  const nested = o[nestedKey];
  if (nested && typeof nested === 'object') {
    const c = coerceStation(nested as Record<string, unknown>);
    if (c) return c;
  }
  const prefix = side === 'origin' ? 'origin' : 'destination';
  const name =
    str(o[`${prefix}_station_name`] ?? o[`${side}_station_name`] ?? o[`${prefix}_name`]);
  const code = str(o[`${prefix}_station_code`] ?? o[`${side}_station_code`]);
  const address = str(
    o[`${prefix}_station_address`] ?? o[`${side}_station_address`] ?? o[`${prefix}_address`]
  );
  return {
    id: num(o[`${prefix}_station_id`], 0),
    name: name || '-',
    code,
    city_id: num(o[`${prefix}_city_id`], 0),
    country_id: num(o[`${prefix}_country_id`], 0),
    full_name: name || undefined,
    address: address || undefined
  };
}

function stopsTextFromRow(r: Record<string, unknown>): string {
  const direct = str(r['stops_text']);
  if (direct) return direct;
  const stops = r['stops'];
  if (Array.isArray(stops) && stops.length > 0) {
    const names = stops.map((x) => (typeof x === 'string' ? x : str((x as Record<string, unknown>)['name'])));
    return `${stops.length} Stops: ${names.join(', ')}`;
  }
  return 'Direct';
}

function operatorFromRow(r: Record<string, unknown>): TrainTrip['operator'] {
  const nested = r['operator'];
  if (nested && typeof nested === 'object') {
    const o = nested as Record<string, unknown>;
    return {
      id: num(o['id'], 0),
      code: str(o['code']),
      name: str(o['name']),
      logo_url: str(o['logo_url'] ?? o['logo']) || null
    };
  }
  const logo = str(r['operator_logo_url'] ?? r['logo_url'] ?? r['operator_logo']);
  return {
    id: num(r['operator_id'], 0),
    code: str(r['operator_code']),
    name: str(r['operator_name'] ?? r['operator']),
    logo_url: logo || null
  };
}

function normalizeTripType(v: unknown): TrainSearchType {
  const s = str(v).toLowerCase().replace(/-/g, '_');
  if (s === 'round_trip' || s === 'roundtrip') return 'round_trip';
  if (s === 'multi_city' || s === 'multicity' || s === 'multi') return 'multi_city';
  return 'one_way';
}

function parsePolicyLeg(row: Record<string, unknown>): TrainPolicyLeg {
  const trainTripId = num(row['train_trip_id'] ?? row['flight_trip_id'], 0);
  return {
    train_trip_id: trainTripId > 0 ? trainTripId : undefined,
    flight_trip_id:
      row['flight_trip_id'] != null ? num(row['flight_trip_id'], 0) || undefined : undefined,
    trip_type: str(row['trip_type']) || undefined,
    is_in_policy: bool(row['is_in_policy'] ?? row['in_policy']),
    can_book: row['can_book'] != null ? bool(row['can_book']) : undefined,
    policy_id: row['policy_id'] == null ? null : num(row['policy_id'], 0),
    requires_approval:
      row['requires_approval'] != null ? bool(row['requires_approval']) : undefined,
    approval_type: str(row['approval_type']) || undefined,
    out_of_policy_reasons: Array.isArray(row['out_of_policy_reasons'])
      ? (row['out_of_policy_reasons'] as unknown[]).map((x) => str(x))
      : undefined,
  };
}

function parsePolicyUser(row: Record<string, unknown>): TrainPolicyUserResult {
  const legsRaw = row['legs'];
  return {
    user_id: num(row['user_id']),
    user_name: str(row['user_name']) || undefined,
    is_in_policy: bool(row['is_in_policy'] ?? row['in_policy']),
    requires_approval:
      row['requires_approval'] != null ? bool(row['requires_approval']) : undefined,
    approval_type: str(row['approval_type']) || undefined,
    out_of_policy_reasons: Array.isArray(row['out_of_policy_reasons'])
      ? (row['out_of_policy_reasons'] as unknown[]).map((x) => str(x))
      : undefined,
    legs: Array.isArray(legsRaw)
      ? legsRaw
          .filter((x) => x && typeof x === 'object')
          .map((x) => parsePolicyLeg(x as Record<string, unknown>))
      : undefined,
  };
}

function parseTripPolicy(raw: unknown): TrainTripPolicy | undefined {
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }
  const r = raw as Record<string, unknown>;
  const violationsRaw = r['violations'];
  const perUserRaw = r['per_user_results'] ?? r['travelers'];
  return {
    is_in_policy: bool(r['is_in_policy'] ?? r['in_policy']),
    can_book: r['can_book'] != null ? bool(r['can_book']) : undefined,
    policy_applicable:
      r['policy_applicable'] != null ? bool(r['policy_applicable']) : undefined,
    policy_id: r['policy_id'] == null ? null : num(r['policy_id'], 0),
    requires_approval:
      r['requires_approval'] != null ? bool(r['requires_approval']) : undefined,
    approval_type: str(r['approval_type']) || undefined,
    message: str(r['message']) || undefined,
    checked_users_count:
      r['checked_users_count'] != null ? num(r['checked_users_count']) : undefined,
    violations: Array.isArray(violationsRaw)
      ? violationsRaw
          .filter((x) => x && typeof x === 'object')
          .map((x) => parsePolicyUser(x as Record<string, unknown>))
      : undefined,
    per_user_results: Array.isArray(perUserRaw)
      ? perUserRaw
          .filter((x) => x && typeof x === 'object')
          .map((x) => parsePolicyUser(x as Record<string, unknown>))
      : undefined,
  };
}

function parseInPolicy(r: Record<string, unknown>): boolean | undefined {
  const policyBlock = r['policy'];
  if (policyBlock && typeof policyBlock === 'object') {
    const nested = policyBlock as Record<string, unknown>;
    if (nested['is_in_policy'] != null) {
      return bool(nested['is_in_policy']);
    }
    if (nested['in_policy'] != null) {
      return bool(nested['in_policy']);
    }
  }
  if (r['in_policy'] != null) {
    return bool(r['in_policy']);
  }
  const nested = r['policy_status'];
  if (nested && typeof nested === 'object' && (nested as Record<string, unknown>)['in_policy'] != null) {
    return bool((nested as Record<string, unknown>)['in_policy']);
  }
  const policy = str(r['policy']).toLowerCase();
  if (policy === 'in_policy') return true;
  if (policy === 'out_of_policy') return false;
  return undefined;
}

function buildTripFromRow(r: Record<string, unknown>, fallbackId: number): TrainTrip {
  const id = num(r['id'] ?? r['trip_one_way_id'] ?? r['train_trip_id'], fallbackId);
  const dep = splitDateTime(
    str(r['departure_datetime'] ?? r['departure_date'] ?? r['available_from'])
  );
  const arr = splitDateTime(str(r['arrival_datetime'] ?? r['arrival_date'] ?? r['available_to']));
  const depTime = str(r['departure_time']) || `${dep.time}:00`;
  const arrTime = str(r['arrival_time']) || `${arr.time}:00`;
  const from = stationFromRow(r, 'from_station', 'origin');
  const to = stationFromRow(r, 'to_station', 'destination');

  return {
    id: id || fallbackId,
    operator: operatorFromRow(r),
    supplier: str(r['supplier']) || undefined,
    train_number: str(r['train_number'] ?? r['train_no'] ?? r['number']),
    train_name: str(r['train_name'] ?? r['service_name']),
    from_station: from,
    to_station: to,
    departure_time: depTime.length >= 5 ? depTime : `${dep.time}:00`,
    arrival_time: arrTime.length >= 5 ? arrTime : `${arr.time}:00`,
    duration_minutes: num(r['duration_minutes'] ?? r['duration'], 0),
    stops_count: num(r['stops_count'], Array.isArray(r['stops']) ? (r['stops'] as unknown[]).length : 0),
    stops_text: stopsTextFromRow(r),
    trip_type: normalizeTripType(r['trip_type'] ?? r['tripType']),
    upgradeAvailable: bool(r['upgrade_Available'] ?? r['upgradeAvailable']),
    class: str(r['class'] ?? r['class_name'] ?? r['travel_class']),
    price: num(r['price'] ?? r['total_price'], 0),
    base_fare: num(r['base_fare'], 0),
    taxes: num(r['taxes'], 0),
    platform_fee: num(r['platform_fee'], 0),
    currency: str(r['currency'] || 'SAR'),
    seats_left: num(r['seats_left'] ?? r['seats_available'], 0),
    refundable: bool(r['refundable'] ?? r['is_refundable']),
    in_policy: parseInPolicy(r),
    policy_status:
      r['policy_status'] && typeof r['policy_status'] === 'object'
        ? (r['policy_status'] as TrainTrip['policy_status'])
        : undefined,
    baggage_included: bool(r['baggage_included'] ?? r['baggage']),
    baggage_kg: num(r['baggage_kg'], 0),
    available_from: dep.date || str(r['available_from']).slice(0, 10),
    available_to: arr.date || str(r['available_to']).slice(0, 10) || dep.date,
    has_corporate_fare: r['has_corporate_fare'] != null ? bool(r['has_corporate_fare']) : undefined,
    recommended_savings:
      r['recommended_savings'] == null ? null : num(r['recommended_savings'], 0),
    child_segments: undefined,
    segments: undefined,
    return_trip: undefined
  };
}

function parseFareSummary(value: unknown): TrainUpgradeOptionFareSummary | undefined {
  if (!value || typeof value !== 'object') {
    return undefined;
  }
  const row = value as Record<string, unknown>;
  return {
    base_fare: num(row['base_fare']),
    fees_and_taxes: num(row['fees_and_taxes']),
    platform_fee: num(row['platform_fee']),
    total: num(row['total'])
  };
}

function parseBaggageAllowance(value: unknown): TrainUpgradeOption['baggage_allowance'] | undefined {
  if (!value || typeof value !== 'object') {
    return undefined;
  }
  const row = value as Record<string, unknown>;
  const carryOn = row['carry_on'];
  const checkedOne = row['checked_bag_1pc'];
  const checkedTwo = row['checked_bag_2pc'];
  return {
    carry_on:
      carryOn && typeof carryOn === 'object'
        ? {
            weight_kg: num((carryOn as Record<string, unknown>)['weight_kg']),
            pieces: num((carryOn as Record<string, unknown>)['pieces'])
          }
        : undefined,
    checked_bag_1pc:
      checkedOne && typeof checkedOne === 'object'
        ? {
            enabled: bool((checkedOne as Record<string, unknown>)['enabled']),
            weight_kg: num((checkedOne as Record<string, unknown>)['weight_kg'])
          }
        : undefined,
    checked_bag_2pc:
      checkedTwo && typeof checkedTwo === 'object'
        ? {
            enabled: bool((checkedTwo as Record<string, unknown>)['enabled']),
            weight_kg: num((checkedTwo as Record<string, unknown>)['weight_kg'])
          }
        : undefined
  };
}

function parseUpgradeOptions(value: unknown): TrainUpgradeOption[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const parsed: TrainUpgradeOption[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const row = entry as Record<string, unknown>;
    const id = num(row['id']);
    if (id <= 0) {
      continue;
    }
    parsed.push({
      id,
      upgrade_name: str(row['upgrade_name']),
      upgrade_type: str(row['upgrade_type']) || undefined,
      eco_type: row['eco_type'] == null ? null : str(row['eco_type']),
      from_class: str(row['from_class']) || undefined,
      to_class: str(row['to_class']) || undefined,
      description: str(row['description']) || undefined,
      price: num(row['price']),
      fare_summary: parseFareSummary(row['fare_summary']),
      baggage_allowance: parseBaggageAllowance(row['baggage_allowance'])
    });
  }
  return parsed;
}

function parseUpgradeOptionsDeep(root: Record<string, unknown>): TrainUpgradeOption[] {
  const direct = parseUpgradeOptions(root['upgrade_options']);
  if (direct.length > 0) {
    return direct;
  }
  const segments = root['segments'];
  if (!Array.isArray(segments)) {
    return [];
  }
  for (const segment of segments) {
    if (!segment || typeof segment !== 'object') {
      continue;
    }
    const nested = parseUpgradeOptions((segment as Record<string, unknown>)['upgrade_options']);
    if (nested.length > 0) {
      return nested;
    }
  }
  return [];
}

function parseAvailableUpgrades(root: Record<string, unknown>): Array<{ id: number; label: string; price?: number }> {
  const fromOptions = parseUpgradeOptionsDeep(root);
  if (fromOptions.length > 0) {
    return fromOptions.map((option) => ({
      id: option.id,
      label: option.upgrade_name || `Upgrade #${option.id}`,
      price: option.price
    }));
  }
  const source = root['available_upgrades'] ?? root['upgrades'];
  if (!Array.isArray(source)) {
    return [];
  }
  const parsed: Array<{ id: number; label: string; price?: number }> = [];
  for (const entry of source) {
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const row = entry as Record<string, unknown>;
    const id = num(row['id']);
    if (id <= 0) {
      continue;
    }
    parsed.push({
      id,
      label: str(row['label'] ?? row['name'] ?? row['upgrade_name']) || `Upgrade #${id}`,
      price: row['price'] == null ? undefined : num(row['price'])
    });
  }
  return parsed;
}

function mergeDetailsExtras(
  root: Record<string, unknown>,
  trip: TrainTrip
): TrainTripDetails {
  const prices = root['prices'];
  const meal = root['meal_options'];
  const seatMap = root['seat_map'];
  const upgradeOptions = parseUpgradeOptionsDeep(root);
  const availableUpgrades = parseAvailableUpgrades(root);
  return {
    ...trip,
    prices: Array.isArray(prices) ? (prices as TrainTripDetails['prices']) : [],
    meal_options: Array.isArray(meal)
      ? (meal as TrainTripDetails['meal_options'])
      : [],
    seat_map:
      seatMap && typeof seatMap === 'object'
        ? (seatMap as TrainTripDetails['seat_map'])
        : undefined,
    upgrade_id: num(root['upgrade_id'], 0) || undefined,
    upgrade_options: upgradeOptions,
    available_upgrades: availableUpgrades,
    disclaimer_text: str(root['disclaimer_text']) || undefined,
    note_text: str(root['note_text'] ?? root['luggage_note']) || undefined,
    policy: parseTripPolicy(root['policy']),
    billing_entity:
      root['billing_entity'] && typeof root['billing_entity'] === 'object'
        ? (root['billing_entity'] as TrainTripDetails['billing_entity'])
        : undefined,
  };
}

function normalizePayloadData(d: Record<string, unknown>): TrainTripDetails | null {
  const segmentsRaw = d['segments'];
  const rootId = num(d['id'] ?? d['trip_one_way_id'], 0);

  if (Array.isArray(segmentsRaw) && segmentsRaw.length > 0) {
    const legs: TrainTrip[] = [];
    for (let i = 0; i < segmentsRaw.length; i++) {
      const row = segmentsRaw[i];
      if (!row || typeof row !== 'object') continue;
      legs.push(buildTripFromRow(row as Record<string, unknown>, rootId || i + 1));
    }
    if (legs.length === 0) return null;
    const first = { ...legs[0], id: rootId || legs[0].id, segments: legs };
    return mergeDetailsExtras(d, first);
  }

  if (d['from_station'] || d['origin_station_name'] || d['train_number']) {
    const outboundPayload: Record<string, unknown> = { ...d };
    delete outboundPayload['return_trip'];
    delete outboundPayload['child_segments'];
    delete outboundPayload['segments'];

    const trip = buildTripFromRow(outboundPayload, rootId || 1);

    const returnRaw = d['return_trip'];
    if (returnRaw && typeof returnRaw === 'object') {
      trip.return_trip = buildTripFromRow(returnRaw as Record<string, unknown>, num((returnRaw as Record<string, unknown>)['id'], trip.id + 1));
    } else {
      const child = d['child_segments'];
      if (child && typeof child === 'object') {
        trip.child_segments = buildTripFromRow(child as Record<string, unknown>, num((child as Record<string, unknown>)['id'], trip.id + 1));
      }
    }

    return mergeDetailsExtras(d, trip);
  }

  return null;
}

/**
 * Maps GET /api/trains/:id JSON (envelope or raw trip) into {@link TrainTripDetailsResponse}.
 */
export function parseTrainTripDetailsResponse(raw: unknown): TrainTripDetailsResponse {
  if (raw == null || typeof raw !== 'object') {
    return { status: false, message: 'Invalid train details response' };
  }

  const root = raw as Record<string, unknown>;

  if (typeof root['status'] === 'boolean' && root['data'] != null) {
    const data = root['data'];
    if (typeof data !== 'object' || data === null) {
      return {
        status: false,
        message: str(root['message']) || 'No data',
        data: undefined
      };
    }
    const normalized = normalizePayloadData(data as Record<string, unknown>);
    if (!normalized) {
      return {
        status: false,
        message: str(root['message']) || 'Could not parse train details',
        data: undefined
      };
    }
    return {
      status: root['status'] as boolean,
      message: str(root['message']),
      data: normalized
    };
  }

  const normalized = normalizePayloadData(root);
  if (!normalized) {
    return { status: false, message: 'Could not parse train details' };
  }
  return { status: true, message: 'OK', data: normalized };
}
