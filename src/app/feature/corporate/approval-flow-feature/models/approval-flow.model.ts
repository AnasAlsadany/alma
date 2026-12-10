export interface ApprovalFlowAssignment {
  type: 'employee' | 'classification';
  ids: number[];
}

export type ApprovalFlowAssignmentType = 'employee' | 'classification';

export interface ApprovalFlowPayload {
  name: string;
  type: string;
  workflow_trigger: string;
  assignment_type: ApprovalFlowAssignmentType;
  employee_ids?: number[];
  classification_ids?: number[];
  is_active: boolean;
  corporate_admin_id?: number;
}

export interface ApprovalFlow {
  id: number;
  name: string;
  type: string;
  workflow_trigger: string;
  assignment_type?: ApprovalFlowAssignmentType;
  is_default?: boolean;
  is_active?: boolean;
}

export interface ApprovalFlowDetail extends ApprovalFlow {
  assignments: ApprovalFlowAssignment[];
  employees: number[];
  classifications: number[];
  assignedEmployees?: ApprovalFlowPickerEmployee[];
  assignedClassifications?: ApprovalFlowPickerClassification[];
}

export interface ApprovalFlowPickerEmployee {
  id: number;
  name: string;
  email?: string;
  employee_code?: string | null;
  is_active?: boolean;
  is_assigned_to_approval_flow?: boolean;
}

export interface ApprovalFlowPickerClassification {
  id: number;
  name: string;
  type?: string | null;
  description?: string | null;
  is_active?: boolean;
  is_assigned_to_approval_flow?: boolean;
}

export interface PickerSelectOption {
  label: string;
  value: number;
}

export function extractPickerItems<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }

  const data = (response as { data?: T[] })?.data;
  if (Array.isArray(data)) {
    return data;
  }

  return [];
}

export function mapEmployeesToSelectOptions(
  employees: ApprovalFlowPickerEmployee[]
): PickerSelectOption[] {
  return employees.map((employee) => ({
    value: employee.id,
    label: employee.employee_code
      ? `${employee.name} (${employee.employee_code})`
      : employee.name,
  }));
}

export function mapClassificationsToSelectOptions(
  classifications: ApprovalFlowPickerClassification[]
): PickerSelectOption[] {
  return classifications.map((classification) => ({
    value: classification.id,
    label: classification.name,
  }));
}

export function buildApprovalFlowPayload(input: {
  name: string;
  type: string;
  workflow_trigger: string;
  processFor: ApprovalFlowAssignmentType;
  employees?: number[];
  classifications?: number[];
  is_active?: boolean;
  corporate_admin_id?: number;
}): ApprovalFlowPayload {
  const assignmentType = input.processFor;
  const isEmployee = assignmentType === 'employee';

  const payload: ApprovalFlowPayload = {
    name: input.name,
    type: input.type,
    workflow_trigger: input.workflow_trigger,
    assignment_type: assignmentType,
    is_active: input.is_active ?? true,
  };

  if (isEmployee) {
    payload.employee_ids = toIdList(input.employees);
  } else {
    payload.classification_ids = toIdList(input.classifications);
  }

  if (input.corporate_admin_id != null) {
    payload.corporate_admin_id = input.corporate_admin_id;
  }

  return payload;
}

export function extractApprovalFlowErrorMessage(error: unknown, fallback: string): string {
  const apiError = (error as { error?: { message?: string; errors?: Record<string, string | string[]> } })?.error;

  if (apiError?.message) {
    return apiError.message;
  }

  if (apiError?.errors) {
    for (const value of Object.values(apiError.errors)) {
      if (Array.isArray(value) && value[0]) {
        return value[0];
      }
      if (typeof value === 'string' && value) {
        return value;
      }
    }
  }

  return fallback;
}

function toIdList(items: unknown): number[] {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item) => {
      if (typeof item === 'object' && item !== null && 'id' in item) {
        return Number((item as { id: number | string }).id);
      }
      return Number(item);
    })
    .filter((id) => !Number.isNaN(id));
}

export function extractApprovalFlowsList(response: any): ApprovalFlow[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  return [];
}

export function extractApprovalFlowDetail(response: any): ApprovalFlowDetail | null {
  const raw = response?.data ?? response;
  if (!raw || typeof raw !== 'object' || raw.id == null) {
    return null;
  }

  let employeeIds: number[] = [];
  let classificationIds: number[] = [];

  if (Array.isArray(raw.assignments)) {
    raw.assignments.forEach((assignment: any) => {
      const ids = toIdList(assignment?.ids ?? assignment?.employee_ids ?? assignment?.classification_ids);

      if (assignment?.type === 'employee') {
        employeeIds = ids;
      } else if (assignment?.type === 'classification') {
        classificationIds = ids;
      }
    });
  }

  if (employeeIds.length === 0) {
    employeeIds = toIdList(raw.employee_ids ?? raw.employees);
  }

  if (classificationIds.length === 0) {
    classificationIds = toIdList(raw.classification_ids ?? raw.classifications);
  }

  const assignmentType: ApprovalFlowAssignmentType =
    raw.assignment_type === 'classification' ||
    (classificationIds.length > 0 && employeeIds.length === 0)
      ? 'classification'
      : 'employee';

  const assignments: ApprovalFlowAssignment[] = [];
  if (employeeIds.length > 0) {
    assignments.push({ type: 'employee', ids: employeeIds });
  }
  if (classificationIds.length > 0) {
    assignments.push({ type: 'classification', ids: classificationIds });
  }

  return {
    id: raw.id,
    name: raw.name ?? '',
    type: raw.type ?? 'blast',
    workflow_trigger: raw.workflow_trigger ?? 'out_of_policy',
    assignment_type: assignmentType,
    is_default: raw.is_default ?? false,
    is_active: raw.is_active ?? true,
    assignments,
    employees: employeeIds,
    classifications: classificationIds,
    assignedEmployees: toPickerEmployees(raw.employees),
    assignedClassifications: toPickerClassifications(raw.classifications),
  };
}

function toPickerEmployees(items: unknown): ApprovalFlowPickerEmployee[] {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null && 'id' in item)
    .map((item) => ({
      id: Number(item['id']),
      name: String(item['name'] ?? ''),
      email: item['email'] != null ? String(item['email']) : undefined,
      employee_code: item['employee_code'] != null ? String(item['employee_code']) : null,
      is_active: item['is_active'] as boolean | undefined,
      is_assigned_to_approval_flow: item['is_assigned_to_approval_flow'] as boolean | undefined,
    }))
    .filter((employee) => !Number.isNaN(employee.id));
}

function toPickerClassifications(items: unknown): ApprovalFlowPickerClassification[] {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null && 'id' in item)
    .map((item) => ({
      id: Number(item['id']),
      name: String(item['name'] ?? ''),
      type: item['type'] != null ? String(item['type']) : null,
      description: item['description'] != null ? String(item['description']) : null,
      is_active: item['is_active'] as boolean | undefined,
      is_assigned_to_approval_flow: item['is_assigned_to_approval_flow'] as boolean | undefined,
    }))
    .filter((classification) => !Number.isNaN(classification.id));
}
