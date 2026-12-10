import {
  TrainPolicyLeg,
  TrainPolicyUserResult,
  TrainTripPolicy,
} from '../pages/trains-booking/services/models/train.model';

/** Policy object returned on POST details resources (flight, hotel, train, cab). */
export interface TravelEntityPolicy {
  readonly is_in_policy?: boolean;
  /** Train search API alias for `is_in_policy`. */
  readonly in_policy?: boolean;
  readonly requires_approval?: boolean;
  readonly can_book?: boolean;
  readonly policy_applicable?: boolean;
}

/** Entity or DTO that may expose `policy` and legacy top-level policy flags. */
export interface TravelPolicySource {
  policy?: TravelEntityPolicy | string | null;
  is_in_policy?: boolean;
  in_policy?: boolean;
  inPolicy?: boolean;
  requires_approval?: boolean;
}

function asBool(v: unknown): boolean | undefined {
  if (typeof v === 'boolean') {
    return v;
  }
  if (v === 1 || v === '1' || v === 'true') {
    return true;
  }
  if (v === 0 || v === '0' || v === 'false') {
    return false;
  }
  return undefined;
}

/** POST details API: read `policy.is_in_policy` (legacy top-level fallback). */
export function resolveIsInPolicy(
  source: TravelPolicySource | null | undefined,
): boolean | undefined {
  if (!source) {
    return undefined;
  }

  const policy = source.policy;
  if (typeof policy === 'string') {
    const normalized = policy.trim().toLowerCase();
    if (normalized === 'in_policy') {
      return true;
    }
    if (normalized === 'out_of_policy') {
      return false;
    }
  }

  if (policy != null && typeof policy === 'object') {
    const p = policy as Record<string, unknown>;
    const nested = asBool(p['is_in_policy']) ?? asBool(p['in_policy']);
    if (nested !== undefined) {
      return nested;
    }

    const travelers = p['travelers'] ?? p['per_user_results'];
    if (Array.isArray(travelers) && travelers.length > 0) {
      const flags = travelers
        .filter((row) => row && typeof row === 'object')
        .map((row) => asBool((row as Record<string, unknown>)['is_in_policy'] ??
          (row as Record<string, unknown>)['in_policy']));
      if (flags.some((flag) => flag === true)) {
        return flags.every((flag) => flag !== false);
      }
    }
  }

  const top =
    asBool(source.is_in_policy) ??
    asBool(source.in_policy) ??
    asBool(source.inPolicy);
  if (top !== undefined) {
    return top;
  }

  const status = (source as Record<string, unknown>)['policy_status'];
  if (status && typeof status === 'object') {
    const fromStatus = asBool((status as Record<string, unknown>)['in_policy']);
    if (fromStatus !== undefined) {
      return fromStatus;
    }
  }

  return undefined;
}

/** POST details API: read `policy.requires_approval` (legacy top-level fallback). */
export function resolveRequiresApproval(
  source: TravelPolicySource | null | undefined,
): boolean {
  if (!source) {
    return false;
  }

  const policy = source.policy;
  if (policy != null && typeof policy === 'object') {
    const p = policy as Record<string, unknown>;
    const nested = asBool(p['requires_approval']);
    if (nested !== undefined) {
      return nested;
    }
  }

  const top = asBool(source.requires_approval);
  if (top !== undefined) {
    return top;
  }

  return false;
}

/** Normalized policy flags for search/list cards across services. */
export interface SearchPolicyFields {
  isInPolicy: boolean;
  is_in_policy: boolean;
  requires_approval: boolean;
}

export function mapSearchPolicyFields(
  source: TravelPolicySource | null | undefined,
): SearchPolicyFields {
  const isInPolicy = resolveIsInPolicy(source) ?? false;
  return {
    isInPolicy,
    is_in_policy: isInPolicy,
    requires_approval: resolveRequiresApproval(source),
  };
}

/** First matching source wins (e.g. hotel package → room → hotel). */
export function resolveRequiresApprovalFromMany(
  ...sources: Array<TravelPolicySource | null | undefined>
): boolean {
  for (const source of sources) {
    if (resolveRequiresApproval(source)) {
      return true;
    }
  }
  return false;
}

/** @deprecated Prefer `resolveIsInPolicy`. */
export const resolveCabIsInPolicy = resolveIsInPolicy;

/** @deprecated Prefer `resolveRequiresApproval`. */
export const resolveCabRequiresApproval = resolveRequiresApproval;

/** @deprecated Prefer `resolveRequiresApproval`. */
export const resolveFlightRequiresApproval = resolveRequiresApproval;

/** @deprecated Prefer `resolveRequiresApprovalFromMany`. */
export const resolveHotelRequiresApproval = resolveRequiresApprovalFromMany;

/** @deprecated Prefer `resolveRequiresApproval`. */
export const resolveTrainRequiresApproval = resolveRequiresApproval;

function legTripId(leg: TrainPolicyLeg): number | undefined {
  const id = leg.train_trip_id ?? leg.flight_trip_id;
  return id != null && id > 0 ? id : undefined;
}

/** Normalize train search/details `policy` (`in_policy`, `travelers`, etc.). */
export function normalizeTrainTripPolicy(
  raw: TrainTripPolicy | Record<string, unknown> | null | undefined,
): TrainTripPolicy | undefined {
  if (raw == null || typeof raw !== 'object') {
    return undefined;
  }

  const r = raw as Record<string, unknown>;
  const travelersRaw = r['per_user_results'] ?? r['travelers'];
  const per_user_results = Array.isArray(travelersRaw)
    ? travelersRaw
        .filter((x) => x && typeof x === 'object')
        .map((x) => {
          const row = x as Record<string, unknown>;
          return {
            user_id: Number(row['user_id']) || 0,
            user_name: row['user_name'] != null ? String(row['user_name']) : undefined,
            is_in_policy: asBool(row['is_in_policy'] ?? row['in_policy']) ?? false,
            requires_approval: asBool(row['requires_approval']),
            approval_type: row['approval_type'] != null ? String(row['approval_type']) : undefined,
          } satisfies TrainPolicyUserResult;
        })
    : undefined;

  const isInPolicy =
    asBool(r['is_in_policy']) ??
    asBool(r['in_policy']) ??
    (per_user_results?.length ? per_user_results.every((user) => user.is_in_policy) : undefined);

  let requiresApproval = asBool(r['requires_approval']);
  if (requiresApproval == null && per_user_results?.length) {
    requiresApproval = per_user_results.some((user) => user.requires_approval) ? true : false;
  }

  if (isInPolicy == null && requiresApproval == null && !per_user_results?.length) {
    return undefined;
  }

  const resolvedInPolicy = isInPolicy ?? false;

  return {
    is_in_policy: resolvedInPolicy,
    in_policy: resolvedInPolicy,
    can_book: asBool(r['can_book']),
    policy_applicable: asBool(r['policy_applicable']),
    policy_id: r['policy_id'] == null ? null : Number(r['policy_id']) || null,
    requires_approval: requiresApproval,
    approval_type: r['approval_type'] != null ? String(r['approval_type']) : undefined,
    message: r['message'] != null ? String(r['message']) : undefined,
    checked_users_count:
      r['checked_users_count'] != null ? Number(r['checked_users_count']) : undefined,
    violations: (raw as TrainTripPolicy).violations,
    per_user_results,
    travelers: per_user_results,
  };
}

function collectLegsForTrip(
  users: TrainPolicyUserResult[] | undefined,
  segmentId: number,
): TrainPolicyLeg[] {
  const matched: TrainPolicyLeg[] = [];
  for (const user of users ?? []) {
    for (const leg of user.legs ?? []) {
      if (legTripId(leg) === segmentId) {
        matched.push(leg);
      }
    }
  }
  return matched;
}

/** Resolves in/out-of-policy for a train leg from details `policy`. */
export function resolveTrainLegInPolicy(
  segmentId: number,
  policy?: TrainTripPolicy | Record<string, unknown> | null,
  segmentFallback?: boolean | null,
): boolean | null {
  const rawPolicy =
    policy != null && typeof policy === 'object'
      ? (policy as Record<string, unknown>)
      : null;
  const tripLevelExplicit =
    rawPolicy != null
      ? (asBool(rawPolicy['is_in_policy']) ?? asBool(rawPolicy['in_policy']))
      : undefined;

  const normalized = normalizeTrainTripPolicy(policy) ?? (policy as TrainTripPolicy | null);
  if (!normalized) {
    if (segmentFallback == null) {
      return null;
    }
    return Boolean(segmentFallback);
  }

  if (normalized.policy_applicable === false) {
    return null;
  }

  if (tripLevelExplicit !== undefined) {
    return tripLevelExplicit;
  }

  const legRows = [
    ...collectLegsForTrip(normalized.per_user_results, segmentId),
    ...collectLegsForTrip(normalized.violations, segmentId),
  ];

  if (legRows.length > 0) {
    return legRows.every((leg) => leg.is_in_policy);
  }

  if (normalized.per_user_results?.length) {
    return normalized.per_user_results.every((user) => user.is_in_policy);
  }

  const aggregate = resolveIsInPolicy(normalized);
  if (aggregate !== undefined) {
    return aggregate;
  }

  return normalized.is_in_policy;
}

export function buildTrainTripCardPolicy(
  legId: number,
  tripPolicy?: TrainTripPolicy | Record<string, unknown> | null,
  segmentFallback?: boolean | null,
): TrainTripPolicy | undefined {
  const normalized = normalizeTrainTripPolicy(tripPolicy);
  let resolved = resolveTrainLegInPolicy(legId, tripPolicy, segmentFallback);
  if (resolved === null && segmentFallback != null) {
    resolved = Boolean(segmentFallback);
  }
  if (resolved === null) {
    return undefined;
  }

  const base = normalized ?? { is_in_policy: resolved };
  return {
    ...base,
    is_in_policy: resolved,
    in_policy: resolved,
    requires_approval: resolveRequiresApproval(base),
  };
}
