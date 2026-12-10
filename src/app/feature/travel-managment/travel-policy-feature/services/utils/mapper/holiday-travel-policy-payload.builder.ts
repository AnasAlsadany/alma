import type {
  HolidayServiceData,
  HolidayServiceExceptions,
  UpdateHolidayPolicyPayload,
} from '../../models/travel-policy-payload.model';
import type { MetadataOption } from '../../models/policy-metadata';
import type { SectorsPolicyFormValue } from '../../models/travel-policy-lta-metadata.model';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';

export interface HolidayBookingFareFormValue {
  enabled: boolean;
  fare_class?: string;
  fare_type?: string;
}

export interface HolidayBookingRulesFormValue {
  enabled: boolean;
  advanced_booking_days?: string;
}

export interface HolidayApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export type HolidaySectorsFormValue = SectorsPolicyFormValue;

export interface HolidayExceptionFormValue {
  country_id: number;
  city_id: number;
  budget: number;
  budget_unit: string;
}

export function buildUpdateHolidayPolicyPayload(
  travelPolicyId: number,
  bookingFare: HolidayBookingFareFormValue | null,
  bookingRules: HolidayBookingRulesFormValue | null,
  approval: HolidayApprovalFormValue | null,
  sectors: HolidaySectorsFormValue | null,
  exceptions: HolidayExceptionFormValue[],
  budgetUnits: MetadataOption[] = [],
): UpdateHolidayPolicyPayload {
  const serviceData: HolidayServiceData = {};

  const fare = omitWhenCardDisabled(bookingFare);
  if (fare) {
    if (fare.fare_class) {
      serviceData.package_type = fare.fare_class;
    }
    if (fare.fare_type) {
      serviceData.fare_type = fare.fare_type;
    }
  }

  const rules = omitWhenCardDisabled(bookingRules);
  if (rules?.advanced_booking_days) {
    const days = Number(rules.advanced_booking_days);
    if (!Number.isNaN(days)) {
      serviceData.advanced_booking_days = days;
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

  Object.assign(serviceData, buildHolidayLtaFromSectorsForm(sectors));

  const exceptionPayload = buildHolidayExceptions(exceptions, budgetUnits);
  if (exceptionPayload) {
    serviceData.exceptions = exceptionPayload;
  }

  return {
    travel_policy_id: travelPolicyId,
    service_type: 'holiday_package',
    service_data: serviceData,
  };
}

function buildHolidayLtaFromSectorsForm(
  sectors: HolidaySectorsFormValue | null | undefined,
): Pick<HolidayServiceData, 'lta_period' | 'lta_sectors_allowed'> {
  const values = omitWhenCardDisabled(sectors);
  if (!values) {
    return {};
  }

  const result: Pick<HolidayServiceData, 'lta_period' | 'lta_sectors_allowed'> = {};
  const ltaPeriod = String(values.lta_period ?? '').trim();

  if (ltaPeriod) {
    result.lta_period = ltaPeriod;
  }

  const sectorsAllowed = Number(values.lta_sectors_allowed);
  if (!Number.isNaN(sectorsAllowed) && sectorsAllowed > 0) {
    result.lta_sectors_allowed = sectorsAllowed;
  }

  return result;
}

function buildHolidayExceptions(
  items: HolidayExceptionFormValue[],
  budgetUnits: MetadataOption[],
): HolidayServiceExceptions | undefined {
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
