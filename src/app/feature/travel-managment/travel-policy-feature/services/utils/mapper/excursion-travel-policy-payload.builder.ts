import type {
  ExcursionBudgetFlexibility,
  ExcursionServiceData,
  ExcursionServiceExceptions,
  ExcursionTripBudget,
  UpdateExcursionPolicyPayload,
} from '../../models/travel-policy-payload.model';
import type { MetadataOption } from '../../models/policy-metadata';
import type { SectorsPolicyFormValue } from '../../models/travel-policy-lta-metadata.model';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';
import type { PolicyServiceExceptionFormValue } from '../policy-service-exceptions.util';
import { buildLtaFieldsFromSectorsForm } from './sectors-policy-payload.util';

export interface ExcursionBookingFareFormValue {
  enabled: boolean;
  fare_class?: string;
  fare_type?: string;
}

export interface ExcursionBookingRulesFormValue {
  enabled: boolean;
  advanced_booking_days?: string;
}

export interface ExcursionBudgetFormValue {
  enabled: boolean;
  return_first_budget?: string;
  return_first_comparison?: string;
  return_second_comparison?: string;
  return_second_budget?: string;
  return_budget_unit?: string;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
}

export interface ExcursionApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export type ExcursionSectorsFormValue = SectorsPolicyFormValue;

export function buildUpdateExcursionPolicyPayload(
  travelPolicyId: number,
  employeeEligibility: string[],
  bookingFare: ExcursionBookingFareFormValue | null,
  bookingRules: ExcursionBookingRulesFormValue | null,
  budget: ExcursionBudgetFormValue | null,
  approval: ExcursionApprovalFormValue | null,
  sectors: ExcursionSectorsFormValue | null,
  exceptions: PolicyServiceExceptionFormValue[],
  budgetUnits: MetadataOption[] = [],
): UpdateExcursionPolicyPayload {
  const serviceData: ExcursionServiceData = {};

  if (employeeEligibility.length) {
    serviceData.employee_eligibility = employeeEligibility;
  }

  const fare = omitWhenCardDisabled(bookingFare);
  if (fare) {
    if (fare.fare_class) {
      serviceData.excursion_type = fare.fare_class;
    }
    if (fare.fare_type) {
      serviceData.fare_type = fare.fare_type;
    }
  }

  const rules = omitWhenCardDisabled(bookingRules);
  if (rules?.advanced_booking_days !== undefined && rules.advanced_booking_days !== '') {
    const days = Number(rules.advanced_booking_days);
    if (!Number.isNaN(days)) {
      serviceData.advanced_booking_days = days;
    }
  }

  const budgetValues = omitWhenCardDisabled(budget);
  if (budgetValues) {
    const tripBudget = buildTripBudget(budgetValues, budgetUnits);
    if (tripBudget) {
      serviceData.budget = tripBudget;
    }

    const flexibility = buildBudgetFlexibility(budgetValues, budgetUnits);
    if (flexibility) {
      serviceData.budget_flexibility = flexibility;
    }
  }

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

  const exceptionPayload = buildExcursionExceptions(exceptions, budgetUnits);
  if (exceptionPayload) {
    serviceData.exceptions = exceptionPayload;
  }

  return {
    travel_policy_id: travelPolicyId,
    service_type: 'excursion',
    service_data: serviceData,
  };
}

function buildTripBudget(
  budget: Omit<ExcursionBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): ExcursionTripBudget | undefined {
  const tripBudget: ExcursionTripBudget = {
    first_budget: Number(budget.return_first_budget ?? 0) || 0,
    first_comparison: budget.return_first_comparison || undefined,
    second_comparison: budget.return_second_comparison || undefined,
    second_budget: Number(budget.return_second_budget ?? 0) || 0,
    budget_unit: resolveBudgetUnitApiValue(budget.return_budget_unit, budgetUnits) || undefined,
  };

  const hasData =
    (tripBudget.first_budget ?? 0) > 0 ||
    !!tripBudget.first_comparison ||
    !!tripBudget.second_comparison ||
    (tripBudget.second_budget ?? 0) > 0 ||
    !!tripBudget.budget_unit;

  return hasData ? tripBudget : undefined;
}

function buildBudgetFlexibility(
  budget: Omit<ExcursionBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): ExcursionBudgetFlexibility | undefined {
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

function buildExcursionExceptions(
  items: PolicyServiceExceptionFormValue[],
  budgetUnits: MetadataOption[],
): ExcursionServiceExceptions | undefined {
  const first = items[0];
  if (!first?.country_id || !first?.city_id) {
    return undefined;
  }

  const budgetUnit =
    resolveBudgetUnitApiValue(first.budget_unit, budgetUnits) || 'fixed_amount';

  return {
    country_id: [first.country_id],
    city_id: [first.city_id],
    budget: Number(first.budget) || 0,
    budget_unit: budgetUnit,
  };
}
