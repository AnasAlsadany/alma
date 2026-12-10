import type { AllowBudgetClassDetail } from '../../models/travel-policy-form.model';
import type {
  FlightAirportDetailApi,
  FlightExceptionsApi,
  FlightRouteBudgetRouteApi,
  FlightScopeBlockApi,
  TravelPolicyServiceApi,
} from '../../models/travel-policy-api.model';
import type { FlightExceptions } from '../../models/travel-policy-payload.model';

export interface FlightScopePreset extends Record<string, unknown> {
  fare_class?: string;
  fare_categories?: string[];
  fare_type?: string;
  advanced_booking_days?: number;
  return?: FlightTripBudgetPreset;
  one_way?: FlightTripBudgetPreset;
  budget_flexibility?: { budget?: number | string; budget_unit?: string };
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
  lta_period?: string;
  lta_sectors_allowed?: number;
  airport_details?: { airport_code: string }[];
}

export interface FlightTripBudgetPreset {
  first_budget?: number | string;
  first_comparison?: string;
  second_budget?: number | string;
  second_comparison?: string;
  budget_unit?: string;
}

export interface FlightExceptionFormPreset {
  enabled: boolean;
  routes: NormalizedExceptionRoute[];
  allowBudgetClass: AllowBudgetClassDetail | null;
}

export interface NormalizedExceptionRoute {
  from_id: number;
  to_id: number;
  budget: number;
  trip: string;
}

export type FlightScopeKey = 'short_haul' | 'long_haul' | 'domestic' | 'international';

type FlightServiceData = Partial<{
  short_haul: FlightScopePreset;
  long_haul: FlightScopePreset;
  domestic: FlightScopePreset;
  international: FlightScopePreset;
  exceptions: FlightExceptionsApi | FlightExceptions;
}>;

type FlightServiceWithData = TravelPolicyServiceApi & {
  service_data?: FlightServiceData;
  flight_exceptions?: FlightExceptionsApi;
};

function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function toTrimmedString(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  const str = String(value).trim();
  return str || undefined;
}

function readServiceData(service: TravelPolicyServiceApi | undefined): FlightServiceData | undefined {
  const typed = service as FlightServiceWithData | undefined;
  const data = typed?.service_data;
  if (!data || typeof data !== 'object') {
    return undefined;
  }
  return data;
}

function normalizeAirportDetails(rows: FlightAirportDetailApi[] | undefined): { airport_code: string }[] {
  if (!rows?.length) {
    return [];
  }

  return rows
    .map((row) => {
      const code =
        toTrimmedString(row?.airport_code) ??
        toTrimmedString(row?.code) ??
        toTrimmedString(row?.name);
      return code ? { airport_code: code } : null;
    })
    .filter((row): row is { airport_code: string } => row != null);
}

function readScopeFromServiceData(
  service: TravelPolicyServiceApi | undefined,
  scope: FlightScopeKey,
): FlightScopePreset | undefined {
  const data = readServiceData(service);
  const raw = data?.[scope];
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }

  const block = raw as Record<string, unknown>;
  const preset: FlightScopePreset = { ...block };

  const airports = block['airport_details'];
  if (Array.isArray(airports)) {
    preset.airport_details = normalizeAirportDetails(airports as FlightAirportDetailApi[]);
  }

  const fareCategories = block['fare_categories'] ?? block['fare_category'];
  if (Array.isArray(fareCategories)) {
    preset.fare_categories = fareCategories.map((entry) => String(entry));
  }

  return preset;
}

function readScopeFromFlightBlocks(
  service: TravelPolicyServiceApi | undefined,
  scope: FlightScopeKey,
): FlightScopePreset | undefined {
  const block = service?.flight_scope_blocks?.find((b) => b.scope === scope);
  if (!block) {
    return undefined;
  }

  const preset: FlightScopePreset = {
    fare_class: block.fare_class ?? undefined,
    fare_type: block.fare_type ?? undefined,
    advanced_booking_days: block.advanced_booking_days ?? undefined,
    in_policy: block.in_policy ?? undefined,
    out_of_policy: block.out_of_policy ?? undefined,
    wallet_allowed: block.wallet_allowed ?? undefined,
    out_of_policy_payment_staff: block.out_of_policy_payment_staff ?? undefined,
    out_of_policy_payment_corporate: block.out_of_policy_payment_corporate ?? undefined,
    fare_categories: Array.isArray(block.fare_categories)
      ? block.fare_categories.map((entry) => String(entry))
      : undefined,
    airport_details: normalizeAirportDetails(block.airport_details),
  };

  const returnBudget = readFlatTripBudget(block, 'return');
  if (returnBudget) {
    preset.return = returnBudget;
  }

  const oneWayBudget = readFlatTripBudget(block, 'one_way');
  if (oneWayBudget) {
    preset.one_way = oneWayBudget;
  }

  if (block.budget_flexibility_budget != null || block.budget_flexibility_budget_unit) {
    preset.budget_flexibility = {
      budget: block.budget_flexibility_budget ?? undefined,
      budget_unit: block.budget_flexibility_budget_unit ?? undefined,
    };
  }

  const ltaPeriod = toTrimmedString(block.lta_period);
  if (ltaPeriod) {
    preset.lta_period = ltaPeriod;
  }
  const ltaSectors = toNumber(block.lta_sectors_allowed);
  if (ltaSectors != null) {
    preset.lta_sectors_allowed = ltaSectors;
  }

  return preset;
}

function readFlatTripBudget(
  block: FlightScopeBlockApi,
  prefix: 'return' | 'one_way',
): FlightTripBudgetPreset | undefined {
  const firstBudget = block[`${prefix}_first_budget` as keyof FlightScopeBlockApi];
  const firstComparison = block[`${prefix}_first_comparison` as keyof FlightScopeBlockApi];
  const secondBudget = block[`${prefix}_second_budget` as keyof FlightScopeBlockApi];
  const secondComparison = block[`${prefix}_second_comparison` as keyof FlightScopeBlockApi];
  const unit = block[`${prefix}_budget_unit` as keyof FlightScopeBlockApi];

  if (
    firstBudget == null &&
    firstComparison == null &&
    secondBudget == null &&
    secondComparison == null &&
    unit == null
  ) {
    return undefined;
  }

  return {
    first_budget: firstBudget as number | string | undefined,
    first_comparison: (firstComparison as string | null) ?? undefined,
    second_budget: secondBudget as number | string | undefined,
    second_comparison: (secondComparison as string | null) ?? undefined,
    budget_unit: (unit as string | null) ?? undefined,
  };
}

export function mapFlightScopePresetFromApi(
  service: TravelPolicyServiceApi | undefined,
  scope: FlightScopeKey,
): FlightScopePreset | undefined {
  if (!service) {
    return undefined;
  }

  const fromServiceData = readScopeFromServiceData(service, scope);
  if (fromServiceData) {
    return fromServiceData;
  }
  return readScopeFromFlightBlocks(service, scope);
}

export function flightServiceHasScope(
  service: TravelPolicyServiceApi | undefined,
  scope: FlightScopeKey,
): boolean {
  return mapFlightScopePresetFromApi(service, scope) != null;
}

export function normalizeExceptionTripForForm(trip: string | undefined): string {
  const normalized = (trip ?? '').trim().toLowerCase();
  if (normalized === 'oneway' || normalized === 'one-way') {
    return 'one_way';
  }
  if (normalized === 'roundtrip') {
    return 'round_trip';
  }
  return normalized || 'one_way';
}

function readExceptionsApi(
  service: TravelPolicyServiceApi | undefined,
): FlightExceptionsApi | undefined {
  if (!service) {
    return undefined;
  }

  const candidates: unknown[] = [
    readServiceData(service)?.exceptions,
    (service as FlightServiceWithData).flight_exceptions,
    (service as unknown as { exceptions?: unknown }).exceptions,
  ];

  for (const candidate of candidates) {
    if (candidate && typeof candidate === 'object') {
      const shaped = candidate as FlightExceptionsApi;
      if (hasFlightExceptionsShape(shaped)) {
        return shaped;
      }
    }
  }

  return undefined;
}

function hasFlightExceptionsShape(value: FlightExceptionsApi): boolean {
  return (
    (value.route?.length ?? 0) > 0 ||
    (value.allow_budget != null && typeof value.allow_budget === 'object') ||
    (value.allow_class != null && typeof value.allow_class === 'object')
  );
}

function normalizeRoute(
  route: FlightRouteBudgetRouteApi | undefined,
): NormalizedExceptionRoute | null {
  if (!route) {
    return null;
  }

  const fromId = toNumber(route.from_id);
  const toId = toNumber(route.to_id);
  if (fromId == null || toId == null || fromId <= 0 || toId <= 0) {
    return null;
  }

  return {
    from_id: fromId,
    to_id: toId,
    budget: toNumber(route.budget) ?? 0,
    trip: normalizeExceptionTripForForm(route.trip),
  };
}

function mapAllowBudgetClass(exceptions: FlightExceptionsApi | undefined): AllowBudgetClassDetail | null {
  if (!exceptions?.allow_budget && !exceptions?.allow_class) {
    return null;
  }

  const budgetHours = toNumber(exceptions.allow_budget?.max_hour) ?? 0;
  const budgetAmount = toNumber(exceptions.allow_budget?.budget) ?? 0;
  const classHours = toNumber(exceptions.allow_class?.max_hour) ?? 0;
  const classValue = toTrimmedString(exceptions.allow_class?.class) ?? '';

  if (budgetHours === 0 && budgetAmount === 0 && classHours === 0 && !classValue) {
    return null;
  }

  return {
    enabled: true,
    allow_budget_hours: budgetHours,
    allow_budget_amount: budgetAmount,
    allow_class_hours: classHours,
    allow_class_value: classValue,
  };
}

function readLegacyRoutes(
  service: TravelPolicyServiceApi | undefined,
): FlightRouteBudgetRouteApi[] {
  const blocks = service?.flight_scope_blocks ?? [];
  return blocks.flatMap((block) => block.route_budget_routes ?? []);
}

function readLegacyAllowBudgetClass(
  service: TravelPolicyServiceApi | undefined,
): AllowBudgetClassDetail | null {
  const blocks = service?.flight_scope_blocks ?? [];
  for (const block of blocks) {
    const data = block as unknown as Record<string, unknown>;
    const budgetHours = toNumber(data['allow_budget_hours']) ?? 0;
    const budgetAmount = toNumber(data['allow_budget_amount']) ?? 0;
    const classHours = toNumber(data['allow_class_hours']) ?? 0;
    const classValue = toTrimmedString(data['allow_class_value']) ?? '';
    if (budgetHours || budgetAmount || classHours || classValue) {
      return {
        enabled: true,
        allow_budget_hours: budgetHours,
        allow_budget_amount: budgetAmount,
        allow_class_hours: classHours,
        allow_class_value: classValue,
      };
    }
  }
  return null;
}

export function mapFlightExceptionsPresetFromApi(
  service: TravelPolicyServiceApi | undefined,
): FlightExceptionFormPreset {
  const exceptions = readExceptionsApi(service);

  const apiRoutes = exceptions?.route?.length ? exceptions.route : readLegacyRoutes(service);
  const routes = apiRoutes
    .map((route) => normalizeRoute(route))
    .filter((route): route is NormalizedExceptionRoute => route != null);

  const allowBudgetClass =
    mapAllowBudgetClass(exceptions) ?? readLegacyAllowBudgetClass(service);

  return {
    enabled: routes.length > 0 || allowBudgetClass != null,
    routes,
    allowBudgetClass,
  };
}

export function flightServiceHasExceptions(service: TravelPolicyServiceApi | undefined): boolean {
  const preset = mapFlightExceptionsPresetFromApi(service);
  return preset.routes.length > 0 || preset.allowBudgetClass != null;
}

export function flightServiceHasHaulScope(service: TravelPolicyServiceApi | undefined): boolean {
  return flightServiceHasScope(service, 'short_haul') || flightServiceHasScope(service, 'long_haul');
}

export function flightServiceHasGeoScope(service: TravelPolicyServiceApi | undefined): boolean {
  return (
    flightServiceHasScope(service, 'domestic') || flightServiceHasScope(service, 'international')
  );
}
