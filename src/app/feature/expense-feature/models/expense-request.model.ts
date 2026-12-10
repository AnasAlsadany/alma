export interface ExpenseRequestFormMeta {
  service_types: Array<{ value: string; label: string }>;
  payment_methods: Array<{ value: string; label: string }>;
  expense_categories: Array<{ id: number; name: string }>;
}

export interface ExpenseRequestDetailsUi {
  id: number;
  tripId: string;
  travelerName: string;
  employeeId: number | null;
  corporateName: string;
  expenseCategory: string;
  expenseCategoryId: number | null;
  service: string;
  expenseDate: string;
  reportDate: string;
  amount: string;
  paidAmount: string;
  paymentMethod: string;
  paymentMethodRaw: string;
  status: string;
  statusClass: string;
  policy: string;
  reasonForOutOfPolicy: string;
  notes: string;
  receipt: string;
  receiptUrl: string;
  action: string;
  reasonForReject: string;
  remark: string;
  reimburseMethod: string;
  reimburseAmount: string;
  reimburseBy: string;
  canAct: boolean;
  approvalStatus: string;
  reimbursementStatus: string;
}

export interface ExpenseRequestReportFilters {
  page?: number;
  per_page?: number;
  date_range?: string;
  date_from?: string;
  date_to?: string;
  date_field?: 'expense_date' | 'created_at';
  created_from?: string;
  created_to?: string;
  status?: string;
  approval_status?: string;
  reimbursement_status?: string;
  is_in_policy?: boolean | string;
  expense_category_id?: number | string;
  service_type?: string;
  search?: string;
  corporate_admin_id?: number | string;
}

export interface ExpenseRequestReportUi {
  id: number;
  tripId: string;
  corporateName: string;
  travelerName: string;
  expenseCategory: string;
  serviceType: string;
  reportDate: string;
  expenseAmount: string;
  policyType: string;
  isInPolicy: boolean;
  status: string;
  approvalStatus: string;
  reimbursementStatus: string;
}

export interface ExpenseRequestReportPage {
  items: ExpenseRequestReportUi[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
  };
}

export interface ExpenseRequestListFilters extends ExpenseRequestReportFilters {
  type?: string;
}

export interface ExpenseRequestListUi {
  id: number;
  claimId: string;
  tripId: string;
  travelerName: string;
  corporateName: string;
  classification: string;
  expenseCategory: string;
  service: string;
  expenseDate: string;
  amount: string;
  reportDate: string;
  status: string;
  statusClass: string;
  approvalStatus: string;
  reimbursementStatus: string;
}

/** @deprecated Use ExpenseRequestListUi */
export type ExpenseReimbursementUi = ExpenseRequestListUi;

export interface ExpenseRequestListPage {
  items: ExpenseRequestListUi[];
  pagination: ExpenseRequestReportPage['pagination'];
}

/** @deprecated Use ExpenseRequestListPage */
export type ExpenseReimbursementPage = ExpenseRequestListPage;

export interface ExpenseActionPreview {
  payment_method: string;
  amount: string;
}

export interface ExpenseTravelerOption {
  id: number;
  name: string;
  email?: string;
}

export interface ExpenseRequestApiDto {
  id?: number;
  trip_id?: string;
  service_type?: string;
  expense_category_id?: number;
  expense_category?: { id?: number; name?: string } | null;
  expense_policy_id?: number | null;
  expense_policy?: {
    id?: number;
    name?: string;
    reimbursement_mode?: string | null;
    approval_flow_type?: string | null;
  } | null;
  employee_id?: number | null;
  employee?: { id?: number; name?: string; email?: string } | null;
  corporate_admin?: { id?: number; name?: string; email?: string } | null;
  corporate_admin_id?: number | null;
  expense_date?: string | null;
  receipt_path?: string | null;
  receipt_url?: string | null;
  amount?: string | number | null;
  paid_amount?: string | number | null;
  payment_method?: string | null;
  notes?: string | null;
  policy_reimbursement_mode?: string | null;
  is_in_policy?: boolean;
  out_of_policy_reasons?: string[] | null;
  approval_status?: string | null;
  reimbursement_status?: string | null;
  status?: string | null;
  can_act?: boolean;
  my_action_status?: string | null;
  my_level?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}
