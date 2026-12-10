import type {
  EsimBudgetFlexibility,
  EsimServiceData,
  EsimServiceExceptions,
  EsimTripBudget,
  UpdateEsimPolicyPayload,
} from '../../models/travel-policy-payload.model';
import type { MetadataOption } from '../../models/policy-metadata';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';

export interface EsimExceptionFormValue {
  coverage_type?: string;
  data_plan?: string;
  budget_limit?: number | string | null;
}

export interface EsimBookingFareFormValue {
  enabled: boolean;
  fare_class?: string;
  fare_type?: string;
  data_plan?: string;
}

export interface EsimBookingRulesFormValue {
  enabled: boolean;
  advanced_booking_days?: string;
}

export interface EsimBudgetFormValue {
  enabled: boolean;
  return_first_budget?: string;
  return_first_comparison?: string;
  return_second_comparison?: string;
  return_second_budget?: string;
  return_budget_unit?: string;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
}

export interface EsimApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export function buildUpdateEsimPolicyPayload(
  travelPolicyId: number,
  bookingFare: EsimBookingFareFormValue | null,
  bookingRules: EsimBookingRulesFormValue | null,
  budget: EsimBudgetFormValue | null,
  approval: EsimApprovalFormValue | null,
  exception: EsimExceptionFormValue | null,
  budgetUnits: MetadataOption[] = [],
): UpdateEsimPolicyPayload {
  const serviceData: EsimServiceData = {};

  const fare = omitWhenCardDisabled(bookingFare);
  if (fare) {
    if (fare.fare_class) {
      serviceData.coverage_type = fare.fare_class;
    }
    if (fare.data_plan) {
      serviceData.data_plan = fare.data_plan;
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

  const exceptionPayload = buildEsimExceptions(exception);
  if (exceptionPayload) {
    serviceData.exceptions = exceptionPayload;
  }

  return {
    travel_policy_id: travelPolicyId,
    service_type: 'esim',
    service_data: serviceData,
  };
}

function buildTripBudget(
  budget: Omit<EsimBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): EsimTripBudget | undefined {
  const tripBudget: EsimTripBudget = {
    first_budget: Number(budget.return_first_budget ?? 0) || 0,
    first_comparison: budget.return_first_comparison || undefined,
    second_comparison: budget.return_second_comparison || undefined,
    second_budget: Number(budget.return_second_budget ?? 0) || 0,
    budget_unit:
      resolveBudgetUnitApiValue(budget.return_budget_unit, budgetUnits) || undefined,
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
  budget: Omit<EsimBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): EsimBudgetFlexibility | undefined {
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

function buildEsimExceptions(
  exception: EsimExceptionFormValue | null,
): EsimServiceExceptions | undefined {
  if (!exception) {
    return undefined;
  }

  const coverageType = exception.coverage_type?.trim();
  const dataPlan = exception.data_plan?.trim();
  const budgetLimit = Number(exception.budget_limit);

  if (!coverageType && !dataPlan && Number.isNaN(budgetLimit)) {
    return undefined;
  }

  return {
    ...(coverageType ? { coverage_type: coverageType } : {}),
    ...(dataPlan ? { data_plan: dataPlan } : {}),
    ...(!Number.isNaN(budgetLimit) ? { budget_limit: budgetLimit } : {}),
  };
}
