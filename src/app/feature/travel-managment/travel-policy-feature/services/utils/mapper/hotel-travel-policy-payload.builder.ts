import type { MetadataOption } from '../../models/policy-metadata';
import type {
  HotelBudgetFlexibility,
  HotelServiceData,
  HotelServiceExceptions,
  UpdateHotelPolicyPayload,
} from '../../models/travel-policy-payload.model';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';

export interface HotelPolicyFormValue {
  hotelCategoryEnabled: boolean;
  mealPlan: string;
  hotelStarRating: number;
  bookingRulesEnabled: boolean;
  advanceBookingDays: string;
}

export interface HotelBudgetFormValue {
  enabled: boolean;
  global_budget?: number;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
}

export interface HotelApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export interface HotelExceptionFormValue {
  country_id: number;
  city_id: number;
  budget: number;
  budget_unit: string;
}

export function buildUpdateHotelPolicyPayload(
  travelPolicyId: number,
  form: HotelPolicyFormValue,
  budget: HotelBudgetFormValue | null,
  approval: HotelApprovalFormValue | null,
  exceptions: HotelExceptionFormValue[],
  budgetUnits: MetadataOption[] = [],
): UpdateHotelPolicyPayload {
  const serviceData: HotelServiceData = {
    meal_plan: form.mealPlan,
    hotel_star_rating: Number(form.hotelStarRating) || 1,
    global_budget: 0,
    global_budget_unit: 'fixed_amount',
    advanced_booking_days: form.bookingRulesEnabled
      ? Number(form.advanceBookingDays) || 0
      : 0,
    in_policy: '',
    out_of_policy: '',
    wallet_allowed: '',
  };

  const budgetValues = omitWhenCardDisabled(budget);
  if (budgetValues) {
    serviceData.global_budget = Number(budgetValues.global_budget ?? 0);
    serviceData.global_budget_unit = 'fixed_amount';

    const flexibility = buildHotelBudgetFlexibility(budgetValues, budgetUnits);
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

  const exceptionPayload = buildHotelExceptions(exceptions, budgetUnits);
  if (exceptionPayload) {
    serviceData.exceptions = exceptionPayload;
  }

  return {
    travel_policy_id: travelPolicyId,
    service_type: 'hotel',
    service_data: serviceData,
  };
}

function buildHotelBudgetFlexibility(
  budget: Omit<HotelBudgetFormValue, 'enabled'>,
  budgetUnits: MetadataOption[],
): HotelBudgetFlexibility | undefined {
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

function buildHotelExceptions(
  items: HotelExceptionFormValue[],
  budgetUnits: MetadataOption[],
): HotelServiceExceptions | undefined {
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
