import type {
  InsuranceServiceData,
  UpdateInsurancePolicyPayload,
} from '../../models/travel-policy-payload.model';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';

export interface InsuranceRequirementsFormValue {
  enabled: boolean;
  travel_insurance?: string;
  insurance_type?: string;
  insurance_providers?: string[];
}

export interface InsuranceBookingRulesFormValue {
  enabled: boolean;
  insurance_purchase_window?: string;
}

export interface InsuranceExceptionFormValue {
  enabled: boolean;
  exception_request_allowed?: string;
}

export interface InsuranceApprovalFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export function buildUpdateInsurancePolicyPayload(
  travelPolicyId: number,
  requirements: InsuranceRequirementsFormValue | null,
  bookingRules: InsuranceBookingRulesFormValue | null,
  exception: InsuranceExceptionFormValue | null,
  approval: InsuranceApprovalFormValue | null,
): UpdateInsurancePolicyPayload {
  const serviceData: InsuranceServiceData = {
    travel_insurance: '',
    insurance_type: '',
    insurance_providers: [],
    insurance_purchase_window: 0,
    exception_request_allowed: '',
    in_policy: '',
    out_of_policy: '',
    wallet_allowed: '',
  };

  const requirementValues = omitWhenCardDisabled(requirements);
  if (requirementValues) {
    if (requirementValues.travel_insurance) {
      serviceData.travel_insurance = requirementValues.travel_insurance;
    }
    if (requirementValues.insurance_type) {
      serviceData.insurance_type = requirementValues.insurance_type;
    }
    if (requirementValues.insurance_providers?.length) {
      serviceData.insurance_providers = requirementValues.insurance_providers;
    }
  }

  const bookingValues = omitWhenCardDisabled(bookingRules);
  if (bookingValues?.insurance_purchase_window !== undefined) {
    serviceData.insurance_purchase_window =
      Number(bookingValues.insurance_purchase_window) || 0;
  }

  const exceptionValues = omitWhenCardDisabled(exception);
  if (exceptionValues?.exception_request_allowed) {
    serviceData.exception_request_allowed = exceptionValues.exception_request_allowed;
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
    service_type: 'insurance',
    service_data: serviceData,
  };
}
