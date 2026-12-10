import type {
  UpdateVisaPolicyPayload,
  VisaBudgetFlexibility,
  VisaServiceData,
} from '../../models/travel-policy-payload.model';
import type { MetadataOption } from '../../models/policy-metadata';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';

export interface VisaBookingFareFormValue {
  enabled: boolean;
  fare_class?: string;
  preferred_destinations?: (string | number)[];
}

export interface VisaBookingRulesFormValue {
  enabled: boolean;
  advanced_booking_days?: string;
}

export interface VisaBudgetFormValue {
  enabled: boolean;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
}

export interface VisaApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export function buildUpdateVisaPolicyPayload(
  travelPolicyId: number,
  bookingFare: VisaBookingFareFormValue | null,
  bookingRules: VisaBookingRulesFormValue | null,
  budget: VisaBudgetFormValue | null,
  approval: VisaApprovalFormValue | null,
  budgetUnits: MetadataOption[] = [],
): UpdateVisaPolicyPayload {
  const serviceData: VisaServiceData = {};

  const fare = omitWhenCardDisabled(bookingFare);
  if (fare) {
    if (fare.fare_class) {
      serviceData.visa_type = fare.fare_class;
    }
    if (fare.preferred_destinations?.length) {
      serviceData.preferred_destinations = fare.preferred_destinations.map(String);
    }
  }

  const rules = omitWhenCardDisabled(bookingRules);
  if (rules?.advanced_booking_days) {
    const days = Number(rules.advanced_booking_days);
    if (!Number.isNaN(days)) {
      serviceData.advanced_booking_days = days;
    }
  }

  const budgetValues = omitWhenCardDisabled(budget);
  if (budgetValues) {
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

  return {
    travel_policy_id: travelPolicyId,
    service_type: 'visa',
    service_data: serviceData,
  };
}

function buildBudgetFlexibility(
  budget: Omit<VisaBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): VisaBudgetFlexibility | undefined {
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
