import type {
  CreateFlightPolicyPayload,
  UpdateFlightPolicyPayload,
  FlightBudgetFlexibility,
  FlightExceptionAllowBudget,
  FlightExceptionAllowClass,
  FlightExceptionRoute,
  FlightExceptions,
  FlightTripBudget,
  FlightScope,
  FlightServiceData,
} from '../../models/travel-policy-payload.model';
import type { MetadataOption } from '../../models/policy-metadata';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import type { SectorsPolicyFormValue } from '../../models/travel-policy-lta-metadata.model';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';
import { buildLtaFieldsFromSectorsForm } from './sectors-policy-payload.util';

export interface FlightPolicyHeaderFormValue {
  name: string;
  business_type: string | string[];
}

function normalizeHeaderBusinessTypes(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter((item) => item !== '');
  }

  const trimmed = value?.trim() ?? '';
  return trimmed ? [trimmed] : [];
}

export interface FlightDistanceTabFormValue {
  bookingFare?: { enabled: boolean; fare_class?: string; fare_categories?: (string | number)[]; fare_type?: string } | null;
  bookingRules?: { enabled: boolean; advanced_booking_days?: string } | null;
  budgetPayment?: FlightBudgetPaymentFormValue | null;
  approvalWallet?: FlightApprovalWalletFormValue | null;
  sectorsPolicy?: SectorsPolicyFormValue | null;
  allowBudgetClass?: FlightAllowBudgetClassFormValue | null;
}

export interface FlightBudgetPaymentFormValue {
  enabled: boolean;
  return_first_budget?: string;
  return_first_comparison?: string;
  return_second_comparison?: string;
  return_second_budget?: string;
  return_budget_unit?: string;
  one_way_first_budget?: string;
  one_way_first_comparison?: string;
  one_way_second_comparison?: string;
  one_way_second_budget?: string;
  one_way_budget_unit?: string;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
  global_budget?: number;
}

export interface FlightApprovalWalletFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export interface FlightAllowBudgetClassFormValue {
  enabled: boolean;
  allow_budget_hours?: number;
  allow_budget_amount?: number;
  allow_class_hours?: number;
  allow_class_value?: string;
}

export interface FlightSharedTabFormValue extends FlightDistanceTabFormValue {
  airportDetails?: {
    enabled: boolean;
    airports: { code: string; name: string }[];
  } | null;
}

export interface FlightExceptionTabFormValue {
  enabled: boolean;
  routes: {
    from_id: number | string;
    to_id: number | string;
    budget: number | null;
    trip: string;
  }[];
  allowBudgetClass?: FlightAllowBudgetClassFormValue | null;
}

export type FlightScopeGroup = 'haul' | 'geo';

export interface BuildFlightServiceDataInput {
  scopeGroup: FlightScopeGroup;
  budgetUnits?: MetadataOption[];
  short_haul?: FlightDistanceTabFormValue | null;
  long_haul?: FlightDistanceTabFormValue | null;
  domestic?: FlightSharedTabFormValue | null;
  international?: FlightSharedTabFormValue | null;
  exceptions?: FlightExceptionTabFormValue | null;
}

export function buildFlightServiceData(input: BuildFlightServiceDataInput): FlightServiceData {
  const serviceData: FlightServiceData = {};
  const exceptions = buildFlightExceptions(input.exceptions);
  const budgetUnits = input.budgetUnits ?? [];

  if (input.scopeGroup === 'haul') {
  const shortHaul = buildFlightScope(input.short_haul, undefined, budgetUnits);
  const longHaul = buildFlightScope(input.long_haul, undefined, budgetUnits);
    if (shortHaul) {
      serviceData.short_haul = shortHaul;
    }
    if (longHaul) {
      serviceData.long_haul = longHaul;
    }
  } else {
    const domestic = buildFlightScope(
      input.domestic,
      input.domestic?.airportDetails ?? null,
      budgetUnits,
    );
    const international = buildFlightScope(
      input.international,
      input.international?.airportDetails ?? null,
      budgetUnits,
    );
    if (domestic) {
      serviceData.domestic = domestic;
    }
    if (international) {
      serviceData.international = international;
    }
  }

  if (exceptions) {
    serviceData.exceptions = exceptions;
  }

  return serviceData;
}

export function buildCreateFlightPolicyPayload(
  header: FlightPolicyHeaderFormValue,
  serviceData: FlightServiceData,
): CreateFlightPolicyPayload {
  return {
    service_type: 'flight',
    business_type: normalizeHeaderBusinessTypes(header.business_type),
    name: header.name?.trim() || undefined,
    service_data: serviceData,
  };
}

export function buildUpdateFlightPolicyPayload(
  travelPolicyId: number,
  header: FlightPolicyHeaderFormValue,
  serviceData: FlightServiceData,
): UpdateFlightPolicyPayload {
  const name = header.name?.trim();
  return {
    travel_policy_id: travelPolicyId,
    service_type: 'flight',
    business_type: normalizeHeaderBusinessTypes(header.business_type),
    ...(name ? { name } : {}),
    service_data: serviceData,
  };
}

function buildFlightScope(
  tab: FlightDistanceTabFormValue | FlightSharedTabFormValue | null | undefined,
  airportDetails?: FlightSharedTabFormValue['airportDetails'],
  budgetUnits: MetadataOption[] = [],
): FlightScope | undefined {
  if (!tab) {
    return undefined;
  }

  const scope: FlightScope = {};
  let hasData = false;

  const fare = omitWhenCardDisabled(tab.bookingFare ?? null);
  if (fare?.fare_class) {
    scope.fare_class = fare.fare_class;
    hasData = true;
  }
  if (fare?.fare_categories?.length) {
    scope.fare_category = fare.fare_categories.map(String);
    hasData = true;
  }
  if (fare?.fare_type) {
    scope.fare_type = fare.fare_type;
    hasData = true;
  }

  const rules = omitWhenCardDisabled(tab.bookingRules ?? null);
  if (rules?.advanced_booking_days) {
    const days = Number(rules.advanced_booking_days);
    if (!Number.isNaN(days)) {
      scope.advanced_booking_days = days;
      hasData = true;
    }
  }

  const budgetFields = buildBudgetFields(tab.budgetPayment ?? null, budgetUnits);
  if (budgetFields.return) {
    scope.return = budgetFields.return;
    hasData = true;
  }
  if (budgetFields.one_way) {
    scope.one_way = budgetFields.one_way;
    hasData = true;
  }
  if (budgetFields.budget_flexibility) {
    scope.budget_flexibility = budgetFields.budget_flexibility;
    hasData = true;
  }

  const approval = omitWhenCardDisabled(tab.approvalWallet ?? null);
  if (approval?.in_policy) {
    scope.in_policy = approval.in_policy;
    hasData = true;
  }
  if (approval?.out_of_policy) {
    scope.out_of_policy = approval.out_of_policy;
    hasData = true;
  }
  if (approval?.wallet_allowed) {
    scope.wallet_allowed = approval.wallet_allowed;
    hasData = true;
  }
  if (approval?.out_of_policy_payment_staff !== undefined) {
    scope.out_of_policy_payment_staff = approval.out_of_policy_payment_staff;
    hasData = true;
  }
  if (approval?.out_of_policy_payment_corporate !== undefined) {
    scope.out_of_policy_payment_corporate = approval.out_of_policy_payment_corporate;
    hasData = true;
  }

  const metadata = buildLtaFieldsFromSectorsForm(tab.sectorsPolicy ?? null);
  if (metadata?.lta_period) {
    scope.lta_period = metadata.lta_period;
    hasData = true;
  }
  if (metadata?.lta_sectors_allowed != null) {
    scope.lta_sectors_allowed = metadata.lta_sectors_allowed;
    hasData = true;
  }

  const airports = omitWhenCardDisabled(airportDetails ?? null);
  if (airports?.airports?.length) {
    const airportDetailRows = airports.airports
      .map((row) => {
        const code = (row.code || row.name || '').trim();
        return code ? { airport_code: code } : null;
      })
      .filter((row): row is { airport_code: string } => row != null);
    if (airportDetailRows.length) {
      scope.airport_details = airportDetailRows;
      hasData = true;
    }
  }

  return hasData ? scope : undefined;
}

function buildBudgetFields(
  raw: FlightBudgetPaymentFormValue | null,
  budgetUnits: MetadataOption[] = [],
): {
  return?: FlightTripBudget;
  one_way?: FlightTripBudget;
  budget_flexibility?: FlightBudgetFlexibility;
} {
  const budget = omitWhenCardDisabled(raw);
  if (!budget) {
    return {};
  }

  const result: {
    return?: FlightTripBudget;
    one_way?: FlightTripBudget;
    budget_flexibility?: FlightBudgetFlexibility;
  } = {};

  const returnBudget = buildTripBudget(
    budget.return_first_budget,
    budget.return_first_comparison,
    budget.return_second_comparison,
    budget.return_second_budget,
    budget.return_budget_unit,
    budgetUnits,
  );
  if (returnBudget) {
    result.return = returnBudget;
  }

  const oneWayBudget = buildTripBudget(
    budget.one_way_first_budget,
    budget.one_way_first_comparison,
    budget.one_way_second_comparison,
    budget.one_way_second_budget,
    budget.one_way_budget_unit,
    budgetUnits,
  );
  if (oneWayBudget) {
    result.one_way = oneWayBudget;
  }

  const hasReturnOrOneway = !!result.return || !!result.one_way;
  const flexibility = buildBudgetFlexibility(budget, budgetUnits);

  if (hasReturnOrOneway && flexibility) {
    result.budget_flexibility = flexibility;
  } else if (!hasReturnOrOneway && flexibility && Number(budget.budget_flexibility_budget ?? 0) > 0) {
    result.budget_flexibility = flexibility;
  }

  return result;
}

function buildBudgetFlexibility(
  budget: Omit<FlightBudgetPaymentFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): FlightBudgetFlexibility | undefined {
  const flexBudget = Number(budget.budget_flexibility_budget ?? 0);
  let apiUnit = resolveBudgetUnitApiValue(budget.budget_flexibility_budget_unit, budgetUnits);

  if (!apiUnit && budgetUnits.length > 0) {
    apiUnit = String(budgetUnits[0].value);
  }

  if (!apiUnit) {
    return undefined;
  }

  return {
    budget: flexBudget,
    budget_unit: apiUnit,
  };
}

function buildFlightExceptions(
  raw: FlightExceptionTabFormValue | null | undefined,
): FlightExceptions | undefined {
  if (!raw?.enabled) {
    return undefined;
  }

  const exceptions: FlightExceptions = {};

  const routes: FlightExceptionRoute[] = (raw.routes ?? [])
    .map((route) => ({
      from_id: Number(route.from_id),
      to_id: Number(route.to_id),
      budget: Number(route.budget ?? 0),
      trip: normalizeTripType(route.trip),
    }))
    .filter((route) => route.from_id > 0 && route.to_id > 0);
  if (routes.length) {
    exceptions.route = routes;
  }

  const allow = omitWhenCardDisabled(raw.allowBudgetClass ?? null);
  if (allow) {
    const allowBudget = buildFlightExceptionAllowBudget(allow);
    if (allowBudget) {
      exceptions.allow_budget = allowBudget;
    }
    const allowClass = buildFlightExceptionAllowClass(allow);
    if (allowClass) {
      exceptions.allow_class = allowClass;
    }
  }

  return Object.keys(exceptions).length > 0 ? exceptions : undefined;
}

function buildFlightExceptionAllowBudget(
  allow: Omit<NonNullable<FlightExceptionTabFormValue['allowBudgetClass']>, 'enabled'>,
): FlightExceptionAllowBudget | undefined {
  const maxHour = Number(allow.allow_budget_hours ?? 0);
  const budget = Number(allow.allow_budget_amount ?? 0);
  if (!maxHour && !budget) {
    return undefined;
  }
  return {
    max_hour: Number.isNaN(maxHour) ? 0 : maxHour,
    budget: Number.isNaN(budget) ? 0 : budget,
  };
}

function buildFlightExceptionAllowClass(
  allow: Omit<NonNullable<FlightExceptionTabFormValue['allowBudgetClass']>, 'enabled'>,
): FlightExceptionAllowClass | undefined {
  const maxHour = Number(allow.allow_class_hours ?? 0);
  const classValue = (allow.allow_class_value ?? '').trim();
  if (!maxHour && !classValue) {
    return undefined;
  }
  return {
    max_hour: Number.isNaN(maxHour) ? 0 : maxHour,
    ...(classValue ? { class: classValue } : {}),
  };
}

function buildTripBudget(
  firstBudget: string | undefined,
  firstComparison: string | undefined,
  secondComparison: string | undefined,
  secondBudget: string | undefined,
  budgetUnit: string | undefined,
  budgetUnits: MetadataOption[],
): FlightTripBudget | undefined {
  const tripBudget: FlightTripBudget = {
    first_budget: toNumber(firstBudget),
    first_comparison: firstComparison || undefined,
    second_comparison: secondComparison || undefined,
    second_budget: toNumber(secondBudget),
    budget_unit: resolveBudgetUnitApiValue(budgetUnit, budgetUnits) || undefined,
  };

  return hasTripBudget(tripBudget) ? tripBudget : undefined;
}

function hasTripBudget(budget: FlightTripBudget): boolean {
  const hasComparison = !!budget.first_comparison || !!budget.second_comparison;
  const hasAmount =
    (budget.first_budget !== undefined && budget.first_budget > 0) ||
    (budget.second_budget !== undefined && budget.second_budget > 0);
  const hasUnit = !!budget.budget_unit;

  return hasComparison || hasAmount || hasUnit;
}

function toNumber(value: string | undefined): number | undefined {
  if (value === undefined || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function normalizeTripType(trip: string): string {
  if (trip === 'oneway') {
    return 'one_way';
  }
  return trip;
}
