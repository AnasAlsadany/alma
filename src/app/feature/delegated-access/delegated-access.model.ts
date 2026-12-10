export interface DelegatedCorporate {
  id: number;
  name: string;
  email?: string;
  reg_code?: string;
  profile_picture_light_url?: string;
  profile_picture_dark_url?: string;
  color_theme?: string;
}

export interface DelegatedAccessState {
  active: boolean;
  corporate_admin_id: number | null;
  assignment_id: number | null;
  permissions: Record<string, boolean>;
  corporate: DelegatedCorporate | null;
}

export interface DelegatedAssignment {
  id: number;
  user_id: number;
  corporate_admin_id: number;
  is_active: boolean;
  permissions: Record<string, boolean>;
  corporate: DelegatedCorporate | null;
  employee_name?: string;
  employee_email?: string;
}

export const EMPTY_DELEGATED_ACCESS: DelegatedAccessState = {
  active: false,
  corporate_admin_id: null,
  assignment_id: null,
  permissions: {},
  corporate: null,
};

export const DEFAULT_PERMISSION_KEYS = [
  'bookings.manage',
  'policies.manage',
  'departments.manage',
  'approvals.manage',
  'wallet.view',
  'reports.view',
  'concierge.manage',
] as const;

export function readEmployeeType(source: unknown): string | null {
  if (!source || typeof source !== 'object') {
    return null;
  }
  const record = source as Record<string, any>;
  const value =
    record['employee_type'] ??
    record['user']?.employee_type ??
    record['staff_profile']?.employee_type ??
    record['user']?.staff_profile?.employee_type ??
    record['profile']?.employee_type ??
    null;
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}
