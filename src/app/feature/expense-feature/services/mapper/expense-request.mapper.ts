import {
  ExpenseRequestApiDto,
  ExpenseRequestDetailsUi,
  ExpenseRequestFormMeta,
  ExpenseRequestListUi,
  ExpenseRequestReportUi,
} from '../../models/expense-request.model';
import {
  formatExpenseDisplayDate,
  formatExpenseStatusLabel,
  resolveExpenseStatusClass,
} from '../../utils/expense.utils';

export function normalizeExpenseRequestFormMeta(
  data: ExpenseRequestFormMeta,
): ExpenseRequestFormMeta {
  return {
    service_types: data?.service_types ?? [],
    payment_methods: data?.payment_methods ?? [],
    expense_categories: data?.expense_categories ?? [],
  };
}

export function mapExpenseRequestReportToUi(
  item: ExpenseRequestApiDto,
): ExpenseRequestReportUi {
  const amount =
    item.amount == null || item.amount === '' ? '' : `SAR ${item.amount}`;
  const isInPolicy = !!item.is_in_policy;

  return {
    id: Number(item.id ?? 0),
    tripId: item.trip_id ?? '',
    corporateName: item.corporate_admin?.name ?? '',
    travelerName: item.employee?.name ?? '',
    expenseCategory: item.expense_category?.name ?? '',
    serviceType: item.service_type ?? '',
    reportDate: formatExpenseDisplayDate(
      item.expense_date ?? item.created_at,
    ),
    expenseAmount: amount,
    policyType: isInPolicy ? 'In Policy' : 'Out of Policy',
    isInPolicy,
    status: item.status ?? '',
    approvalStatus: item.approval_status ?? '',
    reimbursementStatus: item.reimbursement_status ?? '',
  };
}

export function mapExpenseRequestToDetailsUi(
  item: ExpenseRequestApiDto,
): ExpenseRequestDetailsUi {
  const amount =
    item.amount == null || item.amount === '' ? '' : `SAR ${item.amount}`;
  const paidAmount =
    item.paid_amount == null || item.paid_amount === ''
      ? ''
      : `SAR ${item.paid_amount}`;
  const isInPolicy = !!item.is_in_policy;
  const outOfPolicyReasons = Array.isArray(item.out_of_policy_reasons)
    ? item.out_of_policy_reasons
        .map((reason) => formatExpenseStatusLabel(reason))
        .filter(Boolean)
        .join(', ')
    : '';
  const receiptName = resolveReceiptName(item.receipt_path, item.receipt_url);
  const rawStatus = item.status ?? item.approval_status ?? '';
  const reimbursementMode =
    item.expense_policy?.reimbursement_mode ??
    item.policy_reimbursement_mode ??
    '';

  return {
    id: Number(item.id ?? 0),
    tripId: item.trip_id ?? '',
    travelerName: item.employee?.name ?? '',
    employeeId: Number(item.employee_id ?? item.employee?.id ?? 0) || null,
    corporateName: item.corporate_admin?.name ?? '',
    expenseCategory: item.expense_category?.name ?? '',
    expenseCategoryId:
      Number(item.expense_category_id ?? item.expense_category?.id ?? 0) || null,
    service: item.service_type ?? '',
    expenseDate: formatExpenseDisplayDate(item.expense_date),
    reportDate: formatExpenseDisplayDate(item.created_at),
    amount,
    paidAmount,
    paymentMethod: formatExpenseStatusLabel(item.payment_method ?? ''),
    paymentMethodRaw: item.payment_method ?? '',
    status: formatExpenseStatusLabel(rawStatus),
    statusClass: resolveExpenseStatusClass(rawStatus),
    policy: isInPolicy ? 'In Policy' : 'Out of Policy',
    reasonForOutOfPolicy: isInPolicy ? '---' : outOfPolicyReasons || '---',
    notes: item.notes ?? '---',
    receipt: receiptName || '---',
    receiptUrl: item.receipt_url ?? '',
    action: formatExpenseStatusLabel(item.approval_status ?? '') || '---',
    reasonForReject: '---',
    remark: '---',
    reimburseMethod: formatExpenseStatusLabel(reimbursementMode) || '---',
    reimburseAmount: paidAmount || amount || '---',
    reimburseBy: item.corporate_admin?.name ?? '---',
    canAct: !!item.can_act,
    approvalStatus: item.approval_status ?? '',
    reimbursementStatus: item.reimbursement_status ?? '',
  };
}

export function mapExpenseRequestToListUi(
  item: ExpenseRequestApiDto,
): ExpenseRequestListUi {
  const id = Number(item.id ?? 0);
  const rawStatus = item.status ?? item.approval_status ?? '';
  const amount =
    item.amount == null || item.amount === '' ? '' : `SAR ${item.amount}`;

  return {
    id,
    claimId: id ? `CLM-${String(id).padStart(3, '0')}` : '',
    tripId: item.trip_id ?? '',
    travelerName: item.employee?.name ?? '',
    corporateName: item.corporate_admin?.name ?? '',
    classification: '',
    expenseCategory: item.expense_category?.name ?? '',
    service: item.service_type ?? '',
    expenseDate: formatExpenseDisplayDate(item.expense_date),
    amount,
    reportDate: formatExpenseDisplayDate(item.created_at),
    status: formatExpenseStatusLabel(rawStatus),
    statusClass: resolveExpenseStatusClass(rawStatus),
    approvalStatus: formatExpenseStatusLabel(item.approval_status ?? ''),
    reimbursementStatus: formatExpenseStatusLabel(
      item.reimbursement_status ?? '',
    ),
  };
}

export function normalizeTravelersList(
  raw: unknown,
): Array<{ id?: number; name?: string; email?: string }> {
  if (Array.isArray(raw)) {
    return raw;
  }

  if (!raw || typeof raw !== 'object') {
    return [];
  }

  const obj = raw as Record<string, unknown>;

  if (obj['self'] || obj['family_members']) {
    return obj['self']
      ? [obj['self'] as { id?: number; name?: string; email?: string }]
      : [];
  }

  const travelers = obj['travelers'];
  if (Array.isArray(travelers)) {
    return travelers;
  }

  return [];
}

function resolveReceiptName(
  receiptPath?: string | null,
  receiptUrl?: string | null,
): string {
  const source = receiptPath || receiptUrl || '';
  if (!source) {
    return '';
  }

  const cleaned = source.split('?')[0];
  const parts = cleaned.split('/');
  return parts[parts.length - 1] || cleaned;
}
