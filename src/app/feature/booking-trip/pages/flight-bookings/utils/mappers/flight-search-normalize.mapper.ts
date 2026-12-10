import { Flight } from '../../services/models/flight-search.model';
import { FlightDetails } from '../../services/models/flight-details.model';
import { mapSearchPolicyFields } from '../../../../utils/travel-policy.util';

function readUpgradeAvailable(raw: Flight & Record<string, unknown>): boolean {
  if (raw.upgradeAvailable === true) {
    return true;
  }
  if (raw['upgrade_Available'] === true) {
    return true;
  }
  return false;
}

function applyFlightPolicyFields<T extends Flight>(raw: T): T {
  const policyFields = mapSearchPolicyFields(raw);
  const policy =
    raw.policy && typeof raw.policy === 'object'
      ? {
          ...raw.policy,
          is_in_policy: policyFields.is_in_policy,
          requires_approval: policyFields.requires_approval,
        }
      : policyFields.is_in_policy || policyFields.requires_approval
        ? {
            is_in_policy: policyFields.is_in_policy,
            requires_approval: policyFields.requires_approval,
          }
        : raw.policy;

  return {
    ...raw,
    in_policy: policyFields.is_in_policy,
    requires_approval: policyFields.requires_approval,
    policy,
  };
}

/** Normalizes list/search API flight rows (camelCase and legacy snake keys). */
export function normalizeFlightFromSearchApi(raw: Flight): Flight {
  const row = raw as Flight & Record<string, unknown>;
  const withPolicy = applyFlightPolicyFields(raw);
  const upgradeAvailable = readUpgradeAvailable(row);
  const returnFlight = raw.return_flight
    ? normalizeFlightFromSearchApi(raw.return_flight)
    : undefined;
  const childSegments = raw.child_segments
    ? normalizeFlightFromSearchApi(raw.child_segments)
    : undefined;
  const returnSegment = raw.return_segment
    ? normalizeFlightFromSearchApi(raw.return_segment)
    : undefined;

  return {
    ...withPolicy,
    upgradeAvailable,
    return_flight: returnFlight,
    child_segments: childSegments,
    return_segment: returnSegment,
  };
}

/** Normalizes POST `/api/flights/:id/details` (`policy.in_policy`, etc.). */
export function normalizeFlightDetailsFromApi(raw: FlightDetails): FlightDetails {
  return applyFlightPolicyFields(raw);
}

export function normalizeFlightSearchResults(
  recommended: Flight | null,
  others: Flight[],
): { recommended: Flight | null; others: Flight[] } {
  return {
    recommended: recommended ? normalizeFlightFromSearchApi(recommended) : null,
    others: others.map((flight) => normalizeFlightFromSearchApi(flight)),
  };
}
