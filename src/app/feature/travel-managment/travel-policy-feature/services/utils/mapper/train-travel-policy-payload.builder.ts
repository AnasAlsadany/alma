import type {
  CreateTrainPolicyPayload,
  FlightBudgetFlexibility,
  FlightExceptionAllowBudget,
  FlightExceptionAllowClass,
  FlightExceptionRoute,
  TrainExceptionEntry,
  TrainServiceData,
  UpdateTrainPolicyPayload,
} from '../../models/travel-policy-payload.model';
import type { MetadataOption } from '../../models/policy-metadata';
import type { SectorsPolicyFormValue } from '../../models/travel-policy-lta-metadata.model';
import { resolveBudgetUnitApiValue } from '../budget-unit.util';
import { omitWhenCardDisabled } from '../policy-card-form-value.util';
import { buildLtaFieldsFromSectorsForm } from './sectors-policy-payload.util';
import type {
  FlightAllowBudgetClassFormValue,
  FlightExceptionTabFormValue,
} from './flight-travel-policy-payload.builder';

export interface TrainPolicyHeaderFormValue {
  name: string;
  business_type: string;
}

export interface TrainBookingFareFormValue {
  enabled: boolean;
  fare_class?: string;
  fare_categories?: (string | number)[];
  fare_type?: string;
  preferred_train_providers?: (string | number)[];
}

export interface TrainBookingRulesFormValue {
  enabled: boolean;
  advanced_booking_days?: string;
}

export interface TrainBudgetPaymentFormValue {
  enabled: boolean;
  budget_flexibility_budget?: string;
  budget_flexibility_budget_unit?: string;
}

export interface TrainApprovalWalletFormValue {
  enabled: boolean;
  in_policy?: string;
  out_of_policy?: string;
  wallet_allowed?: string;
  out_of_policy_payment_staff?: boolean;
  out_of_policy_payment_corporate?: boolean;
}

export interface BuildTrainServiceDataInput {
  bookingFare?: TrainBookingFareFormValue | null;
  bookingRules?: TrainBookingRulesFormValue | null;
  budgetPayment?: TrainBudgetPaymentFormValue | null;
  approvalWallet?: TrainApprovalWalletFormValue | null;
  sectorsPolicy?: SectorsPolicyFormValue | null;
  exceptions?: FlightExceptionTabFormValue[] | null;
  budgetUnits?: MetadataOption[];
}

export function buildTrainServiceData(input: BuildTrainServiceDataInput): TrainServiceData {
  const serviceData: TrainServiceData = {};
  const budgetUnits = input.budgetUnits ?? [];

  const fare = omitWhenCardDisabled(input.bookingFare ?? null);
  if (fare?.fare_class) {
    serviceData.fare_class = fare.fare_class;
  }
  if (fare?.fare_categories?.length) {
    serviceData.fare_categories = fare.fare_categories.map(String);
  }
  if (fare?.fare_type) {
    serviceData.fare_type = fare.fare_type;
  }
  if (fare?.preferred_train_providers?.length) {
    serviceData.preferred_train_providers = fare.preferred_train_providers.map(String);
  }

  const rules = omitWhenCardDisabled(input.bookingRules ?? null);
  if (rules?.advanced_booking_days) {
    const days = Number(rules.advanced_booking_days);
    if (!Number.isNaN(days)) {
      serviceData.advanced_booking_days = days;
    }
  }

  const flexibility = buildBudgetFlexibility(input.budgetPayment ?? null, budgetUnits);
  if (flexibility) {
    serviceData.budget_flexibility = flexibility;
  }

  const approval = omitWhenCardDisabled(input.approvalWallet ?? null);
  if (approval?.in_policy) {
    serviceData.in_policy = approval.in_policy;
  }
  if (approval?.out_of_policy) {
    serviceData.out_of_policy = approval.out_of_policy;
  }
  if (approval?.wallet_allowed) {
    serviceData.wallet_allowed = approval.wallet_allowed;
  }
  if (approval?.out_of_policy_payment_staff !== undefined) {
    serviceData.out_of_policy_payment_staff = approval.out_of_policy_payment_staff;
  }
  if (approval?.out_of_policy_payment_corporate !== undefined) {
    serviceData.out_of_policy_payment_corporate = approval.out_of_policy_payment_corporate;
  }

  const exceptions = buildTrainExceptions(input.exceptions);
  if (exceptions.length) {
    serviceData.exceptions = exceptions;
  }

  const ltaFields = buildLtaFieldsFromSectorsForm(input.sectorsPolicy ?? null);
  if (ltaFields?.lta_period) {
    serviceData.lta_period = ltaFields.lta_period;
  }
  if (ltaFields?.lta_sectors_allowed != null) {
    serviceData.lta_sectors_allowed = ltaFields.lta_sectors_allowed;
  }

  return serviceData;
}

export function buildCreateTrainPolicyPayload(
  header: TrainPolicyHeaderFormValue,
  serviceData: TrainServiceData,
): CreateTrainPolicyPayload {
  const businessType = header.business_type?.trim();

  return {
    service_type: 'train',
    business_type: businessType ? [businessType] : [],
    name: header.name?.trim() || undefined,
    service_data: serviceData,
  };
}

export function buildUpdateTrainPolicyPayload(
  travelPolicyId: number,
  header: TrainPolicyHeaderFormValue,
  serviceData: TrainServiceData,
): UpdateTrainPolicyPayload {
  const name = header.name?.trim();

  return {
    travel_policy_id: travelPolicyId,
    service_type: 'train',
    ...(name ? { name } : {}),
    service_data: serviceData,
  };
}

function buildBudgetFlexibility(
  raw: TrainBudgetPaymentFormValue | null,
  budgetUnits: MetadataOption[],
): FlightBudgetFlexibility | undefined {
  const budget = omitWhenCardDisabled(raw);
  if (!budget) {
    return undefined;
  }

  const amount = Number(budget.budget_flexibility_budget ?? 0);
  let unit = resolveBudgetUnitApiValue(budget.budget_flexibility_budget_unit, budgetUnits);

  if (!unit && budgetUnits.length > 0) {
    unit = String(budgetUnits[0].value);
  }

  if (!unit || Number.isNaN(amount) || amount <= 0) {
    return undefined;
  }

  return { budget: amount, budget_unit: unit };
}

function buildTrainExceptions(
  raw: FlightExceptionTabFormValue[] | null | undefined,
): TrainExceptionEntry[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [];
  }

  return raw
    .filter((entry) => entry?.enabled !== false)
    .map((entry) => buildTrainExceptionEntry(entry))
    .filter((entry): entry is TrainExceptionEntry => entry != null);
}

function buildTrainExceptionEntry(
  raw: FlightExceptionTabFormValue,
): TrainExceptionEntry | null {
  const entry: TrainExceptionEntry = {};

  const routes: FlightExceptionRoute[] = (raw.routes ?? [])
    .map((route) => ({
      from_id: Number(route.from_id),
      to_id: Number(route.to_id),
      budget: Number(route.budget ?? 0),
      trip: normalizeTripType(route.trip),
    }))
    .filter((route) => route.from_id > 0 && route.to_id > 0);

  if (routes.length) {
    entry.route = routes;
  }

  const allow = omitWhenCardDisabled(raw.allowBudgetClass ?? null);
  if (allow) {
    const allowBudget = buildAllowBudget(allow);
    if (allowBudget) {
      entry.allow_budget = allowBudget;
    }
    const allowClass = buildAllowClass(allow);
    if (allowClass) {
      entry.allow_class = allowClass;
    }
  }

  return Object.keys(entry).length > 0 ? entry : null;
}

function buildAllowBudget(
  allow: Omit<FlightAllowBudgetClassFormValue, 'enabled'>,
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

function buildAllowClass(
  allow: Omit<FlightAllowBudgetClassFormValue, 'enabled'>,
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

function normalizeTripType(trip: string): string {
  if (trip === 'oneway') {
    return 'one_way';
  }
  return trip;
}
