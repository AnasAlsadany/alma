import { SelectOption } from 'shared/components/inputs';
import {
  DashboardAudience,
  DashboardFilterState,
  DashboardQueryParams,
} from '../models/dashboard.model';
import { resolvePeriodDates } from './dashboard.mappers';

export function toSelectOptions(
  items: Array<{ id: number; name: string; code?: string }> | null | undefined,
): SelectOption[] {
  return (items ?? []).map((item) => ({
    value: item.id,
    label: item.code ? `${item.code} — ${item.name}` : item.name,
  }));
}

export function buildDashboardQueryParams(
  state: DashboardFilterState,
  audience: DashboardAudience | null,
): DashboardQueryParams {
  const dates =
    state.date_from && state.date_to
      ? { date_from: state.date_from, date_to: state.date_to }
      : resolvePeriodDates(state.period);

  const params: DashboardQueryParams = {
    ...dates,
    compare_previous_period: state.compare_previous_period,
  };

  const isPlatform = audience === 'platform';
  const showOrgFilters = audience === 'platform' || audience === 'corporate';

  if (isPlatform && state.corporate_admin_id) {
    params.corporate_admin_id = state.corporate_admin_id;
  }

  if (showOrgFilters) {
    if (state.corporate_staff_id) {
      params.corporate_staff_id = state.corporate_staff_id;
    }
    if (state.cost_center_id) {
      params.cost_center_id = state.cost_center_id;
    }
    if (state.billing_entity_id) {
      params.billing_entity_id = state.billing_entity_id;
    }
    if (state.employee_id) {
      params.employee_id = state.employee_id;
    }
    if (state.classification_id) {
      params.classification_id = state.classification_id;
    }
  }

  return params;
}
