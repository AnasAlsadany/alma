import type {
  CruiseServiceData,
  CruiseServiceExceptions,
  FlightBudgetFlexibility,
  FlightTripBudget,
  UpdateCruisePolicyPayload,
} from '../../models/travel-policy-payload.model';
import type { MetadataOption } from '../../models/policy-metadata';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import type { SectorsPolicyFormValue } from '../../models/travel-policy-lta-metadata.model';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';
import { buildLtaFieldsFromSectorsForm } from './sectors-policy-payload.util';

export interface CruiseBookingFareFormValue {
  enabled: boolean;
  fare_class?: string;
  fare_type?: string;
  preferred_cruise_ships?: (string | number)[];
}

export interface CruiseBookingRulesFormValue {
  enabled: boolean;
  advanced_booking_days?: string;
}

export interface CruiseBudgetFormValue {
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
}

export interface CruiseApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export type CruiseSectorsFormValue = SectorsPolicyFormValue;

export interface CruiseExceptionFormValue {
  country_id: number;
  city_id: number;
  budget: number;
  budget_unit: string;
}

export function buildUpdateCruisePolicyPayload(
  travelPolicyId: number,
  bookingFare: CruiseBookingFareFormValue | null,
  bookingRules: CruiseBookingRulesFormValue | null,
  budget: CruiseBudgetFormValue | null,
  approval: CruiseApprovalFormValue | null,
  sectors: CruiseSectorsFormValue | null,
  exceptions: CruiseExceptionFormValue[],
  budgetUnits: MetadataOption[] = [],
): UpdateCruisePolicyPayload {
  const serviceData: CruiseServiceData = {};

  const fare = omitWhenCardDisabled(bookingFare);
  if (fare) {
    if (fare.fare_class) {
      serviceData.fare_class = fare.fare_class;
    }
    if (fare.fare_type) {
      serviceData.fare_type = fare.fare_type;
    }
    if (fare.preferred_cruise_ships?.length) {
      serviceData.preferred_cruise_ships = fare.preferred_cruise_ships.map(String);
    }
  }

  const rules = omitWhenCardDisabled(bookingRules);
  if (rules?.advanced_booking_days) {
    const days = Number(rules.advanced_booking_days);
    if (!Number.isNaN(days)) {
      serviceData.advanced_booking_days = days;
    }
  }

  Object.assign(serviceData, buildNestedBudgetFields(budget, budgetUnits));

  const approvalValues = omitWhenCardDisabled(approval);
  if (approvalValues) {
    if (approvalValues.in_policy) {
      serviceData.in_policy = approvalValues.in_policy;
    }
    if (approvalValues.out_of_policy) {
      serviceData.out_of_policy = approvalValues.out_of_policy;
    }
    if (approvalValues.wallet_allowed) {
      serviceData.wallet_allowed = approvalValues.wallet_allowed;
    }
    if (approvalValues.out_of_policy_payment_staff !== undefined) {
      serviceData.out_of_policy_payment_staff = approvalValues.out_of_policy_payment_staff;
    }
    if (approvalValues.out_of_policy_payment_corporate !== undefined) {
      serviceData.out_of_policy_payment_corporate = approvalValues.out_of_policy_payment_corporate;
    }
  }

  const ltaFields = buildLtaFieldsFromSectorsForm(sectors);
  if (ltaFields?.lta_period) {
    serviceData.lta_period = ltaFields.lta_period;
  }
  if (ltaFields?.lta_sectors_allowed != null) {
    serviceData.lta_sectors_allowed = ltaFields.lta_sectors_allowed;
  }

  const exceptionPayload = buildCruiseExceptions(exceptions, budgetUnits);
  if (exceptionPayload) {
    serviceData.exceptions = exceptionPayload;
  }

  return {
    travel_policy_id: travelPolicyId,
    service_type: 'cruise',
    service_data: serviceData,
  };
}

function buildNestedBudgetFields(
  raw: CruiseBudgetFormValue | null,
  budgetUnits: MetadataOption[],
): Pick<CruiseServiceData, 'return' | 'one_way' | 'budget_flexibility'> {
  const budget = omitWhenCardDisabled(raw);
  if (!budget) {
    return {};
  }

  const result: Pick<CruiseServiceData, 'return' | 'one_way' | 'budget_flexibility'> = {};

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

function buildBudgetFlexibility(
  budget: Omit<CruiseBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): FlightBudgetFlexibility | undefined {
  const flexBudget = Number(budget.budget_flexibility_budget ?? 0);
  const apiUnit = resolveBudgetUnitApiValue(budget.budget_flexibility_budget_unit, budgetUnits);

  if (!apiUnit) {
    return undefined;
  }

  return {
    budget: flexBudget,
    budget_unit: apiUnit,
  };
}

function buildCruiseExceptions(
  items: CruiseExceptionFormValue[],
  budgetUnits: MetadataOption[],
): CruiseServiceExceptions | undefined {
  const valid = items.filter((item) => item.country_id > 0 && item.city_id > 0);
  if (!valid.length) {
    return undefined;
  }

  const budgetUnit =
    resolveBudgetUnitApiValue(valid[0].budget_unit, budgetUnits) || 'fixed_amount';

  return {
    country_id: valid.map((item) => item.country_id),
    city_id: valid.map((item) => item.city_id),
    budget: Number(valid[0].budget) || 0,
    budget_unit: budgetUnit,
  };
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
