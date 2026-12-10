import type { TravelPolicyServiceApi } from '../models/travel-policy-api.model';

export interface PolicyServiceExceptionItem {
  country_id?: number;
  city_id?: number;
  budget: number;
  budget_unit?: string;
}

export interface PolicyServiceExceptionFormValue {
  country_id: number;
  city_id: number;
  budget: number;
  budget_unit: string;
}

export function mapPolicyServiceExceptionsFromApi(
  service: Pick<TravelPolicyServiceApi, 'exceptions'> | null | undefined,
): PolicyServiceExceptionItem[] {
  const ex = service?.exceptions;
  if (!ex?.country_id?.length || !ex?.city_id?.length) {
    return [];
  }

  return [
    {
      country_id: ex.country_id[0],
      city_id: ex.city_id[0],
      budget: Number(ex.budget ?? 0),
      budget_unit: ex.budget_unit ?? 'fixed_amount',
    },
  ];
}

export function mapPolicyServiceExceptionsToFormValues(
  items: PolicyServiceExceptionItem[],
): PolicyServiceExceptionFormValue[] {
  const first = items[0];
  if (!first?.country_id || !first?.city_id) {
    return [];
  }

  return [
    {
      country_id: first.country_id,
      city_id: first.city_id,
      budget: first.budget,
      budget_unit: first.budget_unit ?? 'fixed_amount',
    },
  ];
}
