import type { MetadataOption } from '../../models/policy-metadata';
import type {
  CarRentalBudgetFlexibility,
  CarRentalServiceData,
  UpdateCarRentalPolicyPayload,
} from '../../models/travel-policy-payload.model';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';

export interface CarBookingRulesFormValue {
  enabled: boolean;
  advanced_booking_days?: string;
}

export interface CarBudgetFormValue {
  enabled: boolean;
  global_budget?: number;
  return_budget_unit?: string;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
}

export interface CarApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export function buildUpdateCarRentalPolicyPayload(
  travelPolicyId: number,
  bookingRules: CarBookingRulesFormValue | null,
  budget: CarBudgetFormValue | null,
  approval: CarApprovalFormValue | null,
  budgetUnits: MetadataOption[] = [],
): UpdateCarRentalPolicyPayload {
  const serviceData: CarRentalServiceData = {
    advanced_booking_days: 0,
    budget: 0,
    budget_unit: 'fixed_amount',
    in_policy: '',
    out_of_policy: '',
    wallet_allowed: '',
  };

  const bookingValues = omitWhenCardDisabled(bookingRules);
  if (bookingValues?.advanced_booking_days) {
    serviceData.advanced_booking_days = Number(bookingValues.advanced_booking_days) || 0;
  }

  const budgetValues = omitWhenCardDisabled(budget);
  if (budgetValues) {
    serviceData.budget = Number(budgetValues.global_budget ?? 0);
    serviceData.budget_unit =
      resolveBudgetUnitApiValue(
        budgetValues.return_budget_unit || budgetValues.budget_flexibility_budget_unit,
        budgetUnits,
      ) || 'fixed_amount';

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
    service_type: 'car_rental',
    service_data: serviceData,
  };
}

function buildBudgetFlexibility(
  budget: Omit<CarBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): CarRentalBudgetFlexibility | undefined {
  const flexBudget = Number(budget.budget_flexibility_budget ?? 0);
  const flexUnit = resolveBudgetUnitApiValue(budget.budget_flexibility_budget_unit, budgetUnits);

  if (!flexUnit || flexBudget <= 0) {
    return undefined;
  }

  return {
    budget: flexBudget,
    budget_unit: flexUnit,
  };
}
