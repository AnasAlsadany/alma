import {
  ExpensePolicyApiDto,
  ExpensePolicyFormMeta,
  ExpensePolicyUi,
} from '../../models/expense-policy.model';

export function mapPolicyToUi(item: ExpensePolicyApiDto): ExpensePolicyUi {
  const id = Number(item.expense_policy_id ?? item.id ?? 0);
  const statusRaw = item.status;
  const status =
    statusRaw === true ||
    statusRaw === 'true' ||
    statusRaw === 'active' ||
    statusRaw === 'ACTIVE';

  const corporateIdsFromIds = Array.isArray(item.corporate_ids)
    ? item.corporate_ids
        .map(Number)
        .filter((value) => Number.isFinite(value) && value > 0)
    : [];
  const corporateIdsFromCorporates = Array.isArray(item.corporates)
    ? item.corporates
        .map((corporate) => Number(corporate?.id))
        .filter((value) => Number.isFinite(value) && value > 0)
    : [];
  const corporateIds =
    corporateIdsFromIds.length > 0
      ? corporateIdsFromIds
      : corporateIdsFromCorporates;

  const approvalAssignments = Array.isArray(item.approval_assignments)
    ? item.approval_assignments
        .map((assignment) => {
          if (typeof assignment === 'number') {
            return Number(assignment);
          }
          return Number(
            assignment?.employee_id ?? assignment?.employee?.id ?? 0,
          );
        })
        .filter((value) => Number.isFinite(value) && value > 0)
    : [];

  return {
    id,
    name: item.name ?? '',
    description: item.description ?? item.notes ?? '',
    status: statusRaw === 'inactive' ? false : status,
    corporate_assigned: Number(
      item.corporate_assigned ??
        item.corporates_count ??
        corporateIds.length ??
        0,
    ),
    expense_category_id: item.expense_category_id ?? null,
    receipt_required: !!item.receipt_required,
    auto_approval_threshold_amount:
      item.auto_approval_threshold_amount == null
        ? null
        : Number(item.auto_approval_threshold_amount),
    approval_timeline:
      item.approval_timeline == null ? null : Number(item.approval_timeline),
    approval_flow_type: item.approval_flow_type ?? null,
    approval_assignments: approvalAssignments,
    reimbursement_mode: item.reimbursement_mode ?? null,
    reimbursement_timeline:
      item.reimbursement_timeline == null
        ? null
        : Number(item.reimbursement_timeline),
    corporate_ids: corporateIds,
    corporates: Array.isArray(item.corporates)
      ? item.corporates
          .map((corporate) => ({
            id: Number(corporate?.id ?? 0),
            name: corporate?.name ?? '',
          }))
          .filter((corporate) => corporate.id > 0)
      : [],
  };
}

export function normalizePolicyFormMeta(
  data: ExpensePolicyFormMeta,
): ExpensePolicyFormMeta {
  return {
    categories: data?.categories ?? [],
    approval_flow_types: data?.approval_flow_types ?? [],
    reimbursement_modes: data?.reimbursement_modes ?? [],
    statuses: data?.statuses ?? [],
    requires_corporate_ids_for_employees:
      !!data?.requires_corporate_ids_for_employees,
    employees: data?.employees ?? [],
  };
}
