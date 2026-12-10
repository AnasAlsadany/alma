export type ExpensePolicyStatus = 'active' | 'inactive';

export interface ExpensePolicyUi {
  id: number;
  name: string;
  description: string;
  status: boolean;
  corporate_assigned: number;
  expense_category_id?: number | null;
  receipt_required?: boolean;
  auto_approval_threshold_amount?: number | null;
  approval_timeline?: number | null;
  approval_flow_type?: string | null;
  approval_assignments?: number[];
  reimbursement_mode?: string | null;
  reimbursement_timeline?: number | null;
  corporate_ids?: number[];
  corporates?: Array<{ id: number; name: string }>;
}

export interface ExpensePolicyPayload {
  name: string;
  expense_category_id: number;
  receipt_required: boolean;
  auto_approval_threshold_amount: number;
  approval_timeline: number;
  approval_flow_type: string;
  approval_assignments: number[];
  reimbursement_mode: string;
  reimbursement_timeline: number;
  status: ExpensePolicyStatus;
  corporate_ids: number[];
}

export interface ExpensePolicyFormMeta {
  categories: Array<{ id: number; name: string }>;
  approval_flow_types: Array<{ value: string; label: string }>;
  reimbursement_modes: Array<{ value: string; label: string }>;
  statuses: Array<{ value: string; label: string }>;
  requires_corporate_ids_for_employees: boolean;
  employees: Array<{
    id: number;
    name: string;
    email?: string;
    parent_id?: number;
    can_be_approver?: boolean;
  }>;
}

export interface ExpensePolicyApiDto {
  expense_policy_id?: number;
  id?: number;
  name?: string;
  description?: string;
  notes?: string;
  status?: ExpensePolicyStatus | boolean | string | null;
  corporate_assigned?: number;
  corporates_count?: number;
  corporate_ids?: number[];
  corporates?: Array<{ id?: number; name?: string; email?: string }> | null;
  expense_category_id?: number | null;
  receipt_required?: boolean;
  auto_approval_threshold_amount?: number | string | null;
  approval_timeline?: number | string | null;
  approval_flow_type?: string | null;
  approval_assignments?:
    | number[]
    | Array<{
        employee_id?: number;
        level?: number;
        employee?: { id?: number; name?: string; email?: string };
      }>
    | null;
  reimbursement_mode?: string | null;
  reimbursement_timeline?: number | string | null;
}
