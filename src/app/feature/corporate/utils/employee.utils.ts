import {
  EmployeeApproverFor,
  normalizeApproverFor,
  normalizeApproverTripType,
} from '../models/employee.enums';
import type {
  Employee,
  EmployeeApprover,
  EmployeeApproverUserRef,
  EmployeeCostCenter,
  EmployeeInvoiceProfile,
  EmployeeSelectOption,
  EmployeeTravelPolicyAssignment,
  FormApprover,
  SelectOption,
} from '../models/employee.model';

export function getEmployeeApproversList(
  employee: Employee | null | undefined
): EmployeeApprover[] {
  if (!employee) {
    return [];
  }

  const list = employee.employee_approvers ?? employee.approvers ?? [];
  return Array.isArray(list) ? list : [];
}

function parseApproverLevel(level: string | number): number {
  if (typeof level === 'number' && !Number.isNaN(level)) {
    return level;
  }

  const levelStr = String(level);
  if (/^\d+$/.test(levelStr)) {
    return Number(levelStr);
  }

  const match = levelStr.match(/level_(\d+)/i);
  return match ? Number(match[1]) : 1;
}

function toOptionalApproverId(value: string | number | undefined | null): number | undefined {
  if (value == null || value === '') {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function mapSingleFormApproverToPayload(approver: FormApprover): EmployeeApprover | null {
  const approver_id = Number(approver.approver);
  if (!Number.isFinite(approver_id) || approver_id <= 0) {
    return null;
  }

  return {
    trip_type: approver.tripType,
    approver_for: approver.approvalFor,
    approver_id,
    delegate_approver_id: toOptionalApproverId(approver.delegateApprover),
    work_email: approver.workEmail,
    level: parseApproverLevel(approver.level),
    short_haul: approver.applicableFlightTypes?.shortHaul ?? false,
    long_haul: approver.applicableFlightTypes?.longHaul ?? false,
  };
}


export function mapFormApproversToPayload(approvers: FormApprover[]): EmployeeApprover[] {
  return approvers
    .map(mapSingleFormApproverToPayload)
    .filter((approver): approver is EmployeeApprover => approver != null);
}


export function mapFormApproversToUpdatePayload(approvers: FormApprover[]): EmployeeApprover[] {
  return approvers
    .map((approver) => {
      const base = mapSingleFormApproverToPayload(approver);
      if (!base) {
        return null;
      }

      const recordId = Number(approver.employeeApproverId);
      if (Number.isFinite(recordId) && recordId > 0) {
        return { ...base, id: recordId };
      }

      return base;
    })
    .filter((approver): approver is EmployeeApprover => approver != null);
}

export function mapApiApproversToForm(
  approvers: Array<EmployeeApprover | Record<string, unknown>> = []
): FormApprover[] {
  return approvers.map((raw) => {
    const approver = raw as Record<string, unknown>;
    const applicableFlightTypes = approver['applicableFlightTypes'] as
      | { shortHaul?: boolean; longHaul?: boolean }
      | undefined;
    const approverRelation = approver['approver'] as EmployeeApproverUserRef | undefined;
    const delegateRelation = approver['delegate_approver'] as EmployeeApproverUserRef | undefined;

    return {
      employeeApproverId:
        approver['id'] != null && approver['id'] !== ''
          ? Number(approver['id'])
          : undefined,
      tripType: normalizeApproverTripType(
        String(approver['trip_type'] ?? approver['tripType'] ?? '')
      ),
      approvalFor: normalizeApproverFor(
        String(approver['approver_for'] ?? approver['approvalFor'] ?? EmployeeApproverFor.AllBookings)
      ),
      approver: String(
        approver['approver_id'] ?? approverRelation?.id ?? approver['approver'] ?? ''
      ),
      approverName: approverRelation?.name,
      delegateApprover:
        approver['delegate_approver_id'] != null
          ? String(approver['delegate_approver_id'])
          : delegateRelation?.id != null
            ? String(delegateRelation.id)
            : String(approver['delegateApprover'] ?? ''),
      delegateApproverName: delegateRelation?.name,
      workEmail: String(approver['work_email'] ?? approver['workEmail'] ?? ''),
      level: String(approver['level'] ?? 1),
      applicableFlightTypes: {
        shortHaul: Boolean(approver['short_haul'] ?? applicableFlightTypes?.shortHaul),
        longHaul: Boolean(approver['long_haul'] ?? applicableFlightTypes?.longHaul),
      },
    };
  });
}

export function extractEmployeeApprovers(
  apiResponse: Record<string, unknown> | null | undefined
): EmployeeApprover[] {
  const raw =
    apiResponse?.['employee_approvers'] ??
    apiResponse?.['approvers'] ??
    (apiResponse?.['staff_profile'] as Record<string, unknown> | undefined)?.['employee_approvers'] ??
    (apiResponse?.['staff_profile'] as Record<string, unknown> | undefined)?.['approvers'] ??
    [];

  return Array.isArray(raw) ? (raw as EmployeeApprover[]) : [];
}

export function toEmployeeSelectOption(
  item: Record<string, unknown>
): EmployeeSelectOption | null {
  const staffProfile = (item['staff_profile'] as Record<string, unknown> | undefined) ?? {};
  const firstName = String(staffProfile['first_name'] ?? item['first_name'] ?? '').trim();
  const lastName = String(staffProfile['last_name'] ?? item['last_name'] ?? '').trim();
  const name = String(item['name'] ?? '').trim() || `${firstName} ${lastName}`.trim();
  const id = Number(item['id'] ?? item['user_id'] ?? staffProfile['user_id']);

  if (!Number.isFinite(id) || id <= 0) {
    return null;
  }

  return {
    id,
    name: name || `Employee #${id}`,
    email: String(item['email'] ?? staffProfile['email'] ?? ''),
    employee_code:
      (staffProfile['employee_code'] as string | null | undefined) ??
      (item['employee_code'] as string | null | undefined) ??
      null,
    can_be_approver: Boolean(item['can_be_approver']),
  };
}

export function mapEmployeeSelectOptionsToSelectOptions(
  employees: EmployeeSelectOption[]
): SelectOption[] {
  return employees.map((employee) => ({
    value: employee.id,
    label: employee.employee_code
      ? `${employee.name} (${employee.employee_code})`
      : employee.name,
  }));
}

export function extractApiList<T = unknown>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }

  const payload = response as { data?: T[] | { data?: T[] } };
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (payload?.data && Array.isArray((payload.data as { data?: T[] }).data)) {
    return (payload.data as { data: T[] }).data;
  }

  return [];
}

function toNumberId(value: unknown): number | null {
  if (value == null || value === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function extractRelationId(
  directId: unknown,
  relation?: { id?: unknown } | null,
  fallbackId?: unknown
): number | null {
  return (
    toNumberId(directId) ??
    toNumberId(relation?.id) ??
    toNumberId(fallbackId)
  );
}

function extractRelationInfo(
  relation?: { id?: unknown; name?: unknown; description?: unknown } | null
): { id: number; name: string; description?: string } | null {
  if (!relation || relation.id == null) {
    return null;
  }

  const id = toNumberId(relation.id);
  if (id == null) {
    return null;
  }

  return {
    id,
    name: String(relation.name ?? ''),
    description:
      relation.description != null ? String(relation.description) : undefined,
  };
}

function asEmployeeCostCenter(value: unknown): EmployeeCostCenter | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const id = toNumberId((value as { id?: unknown }).id);
  if (id == null) {
    return null;
  }

  const costCenter = value as {
    code?: string;
    name?: string;
    budget?: string;
    amount?: string;
  };

  return {
    id,
    code: costCenter.code,
    name: costCenter.name,
    budget: costCenter.budget,
    amount: costCenter.amount,
  };
}

function resolveEmployeeCostCenter(apiResponse: any): string | EmployeeCostCenter | null {
  return (
    asEmployeeCostCenter(apiResponse?.cost_center) ??
    asEmployeeCostCenter(apiResponse?.billing_entity?.cost_center) ??
    (typeof apiResponse?.cost_center === 'string' ? apiResponse.cost_center : null)
  );
}

function resolveEmployeeCostCenterId(apiResponse: any): number | null {
  return (
    toNumberId(apiResponse?.cost_center_id) ??
    asEmployeeCostCenter(apiResponse?.cost_center)?.id ??
    asEmployeeCostCenter(apiResponse?.billing_entity?.cost_center)?.id ??
    null
  );
}

function asTravelPolicyAssignment(value: unknown): EmployeeTravelPolicyAssignment | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const id = toNumberId((value as { id?: unknown }).id);
  if (id == null) {
    return null;
  }

  const policy = value as {
    name?: string;
    policy_type?: string;
    business_types?: string[];
    assigned_via?: string;
  };

  return {
    id,
    name: policy.name,
    policy_type: policy.policy_type,
    business_types: policy.business_types,
    assigned_via: policy.assigned_via,
  };
}

function resolveTravelPolicies(apiResponse: any): Employee['travel_policies'] | null {
  const nested = apiResponse?.travel_policies;
  if (!nested || typeof nested !== 'object' || Array.isArray(nested)) {
    return null;
  }

  return {
    business: asTravelPolicyAssignment(nested.business),
    lta: asTravelPolicyAssignment(nested.lta),
  };
}

function resolveTravelPolicyIds(apiResponse: any): number[] | undefined {
  const rawIds = apiResponse?.travel_policy_ids;
  if (Array.isArray(rawIds) && rawIds.length > 0) {
    return rawIds
      .map((id: unknown) => Number(id))
      .filter((id: number) => Number.isFinite(id));
  }

  const nested = apiResponse?.travel_policies;
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    const ids = [
      asTravelPolicyAssignment(nested.business)?.id,
      asTravelPolicyAssignment(nested.lta)?.id,
    ].filter((id): id is number => id != null);

    return ids.length > 0 ? ids : undefined;
  }

  if (Array.isArray(nested) && nested.length > 0) {
    return nested
      .map((item: unknown) =>
        typeof item === 'object' && item !== null
          ? Number((item as { id?: unknown }).id)
          : Number(item)
      )
      .filter((id: number) => Number.isFinite(id));
  }

  return undefined;
}

function resolveEmployeeInvoiceProfile(apiResponse: any): EmployeeInvoiceProfile | null {
  const profile =
    apiResponse?.invoice_profile ??
    (typeof apiResponse?.billing_entity === 'object'
      ? apiResponse?.billing_entity?.invoice_profile
      : null);

  if (!profile || typeof profile !== 'object') {
    return null;
  }

  const id = toNumberId(profile.id);
  if (id == null) {
    return null;
  }

  return {
    id,
    display_name: profile.display_name,
    billing_entity_name: profile.billing_entity_name,
    billing_entity_code: profile.billing_entity_code,
    billing_address: profile.billing_address,
    currency: profile.currency,
    commercial_registry_number: profile.commercial_registry_number,
    vat_number: profile.vat_number,
    tax_description: profile.tax_description,
    address_summary: profile.address_summary,
    logo_url: profile.logo_url,
    contact_work_email: profile.contact_work_email,
  };
}

export function getEmployeeClassificationId(source: any): number | null {
  if (!source) {
    return null;
  }

  return extractRelationId(
    source.classification_id,
    source.classification_info ?? source.classification,
    source.staff_profile?.classification_id ?? source.staff_profile?.classification
  );
}

export function getEmployeeClassificationName(source: any): string | null {
  if (!source) {
    return null;
  }

  const name =
    source.classification_info?.name ??
    (typeof source.classification === 'object' ? source.classification?.name : null) ??
    (typeof source.staff_profile?.classification === 'object'
      ? source.staff_profile?.classification?.name
      : null);

  return name != null && String(name).trim() ? String(name) : null;
}

export function getEmployeeGradeId(source: any): number | null {
  if (!source) {
    return null;
  }

  return extractRelationId(
    source.grade_id,
    source.grade_info ?? source.grade,
    source.staff_profile?.grade_id ?? source.staff_profile?.grade
  );
}

export function findUserInRelationList(
  items: any[],
  userId: number
): { id: number; name: string } | null {
  for (const item of items) {
    const users = item?.users ?? item?.user_ids ?? [];
    if (!Array.isArray(users)) {
      continue;
    }

    const isMember = users.some(
      (user: unknown) => Number(typeof user === 'object' && user !== null && 'id' in user
        ? (user as { id: unknown }).id
        : user) === userId
    );

    if (isMember) {
      const id = toNumberId(item.id);
      if (id != null) {
        return { id, name: String(item.name ?? '') };
      }
    }
  }

  return null;
}

export function transformApiResponseToEmployee(apiResponse: any): Employee {
  const employeeApprovers = extractEmployeeApprovers(apiResponse);
  const travelPolicies = resolveTravelPolicies(apiResponse);

  return {
    
    id: apiResponse.id,
    name: apiResponse.name,
    email: apiResponse.email,
    phone_number: apiResponse.phone_number,
    profile_image: apiResponse.profile_image,
    role: apiResponse.role,
    parent_id: apiResponse.parent_id,
    is_active: apiResponse.is_active,
    otp: apiResponse.otp,
    otp_code: apiResponse.otp_code,
    otp_expires_at: apiResponse.otp_expires_at,
    otp_attempts: apiResponse.otp_attempts,
    otp_verified_at: apiResponse.otp_verified_at,
    type: apiResponse.type,
    created_at: apiResponse.created_at,
    updated_at: apiResponse.updated_at,
    classification_id: extractRelationId(
      apiResponse.classification_id,
      apiResponse.classification,
      apiResponse.staff_profile?.classification_id ??
        apiResponse.staff_profile?.classification
    ),
    grade_id: extractRelationId(
      apiResponse.grade_id,
      apiResponse.grade,
      apiResponse.staff_profile?.grade_id ?? apiResponse.staff_profile?.grade
    ),
    classification_info:
      extractRelationInfo(apiResponse.classification) ??
      extractRelationInfo(apiResponse.staff_profile?.classification),
    grade_info:
      extractRelationInfo(apiResponse.grade) ??
      extractRelationInfo(apiResponse.staff_profile?.grade),
    cost_center_id: resolveEmployeeCostCenterId(apiResponse),
    cost_center: resolveEmployeeCostCenter(apiResponse),
    invoice_profile: resolveEmployeeInvoiceProfile(apiResponse),
    billing_entity: apiResponse.billing_entity ?? null,
    travel_policies: travelPolicies,
    travel_policy_ids: resolveTravelPolicyIds(apiResponse),
    travel_policy:
      apiResponse.travel_policy ??
      travelPolicies?.business?.name ??
      null,
    contract_type: apiResponse.contract_type,
    approved_travelers: apiResponse.approved_travelers,

    
    staff_profile: apiResponse.staff_profile
      ? {
          ...apiResponse.staff_profile,
          contract_type:
            apiResponse.staff_profile.contract_type ?? apiResponse.contract_type,
          approved_travelers:
            apiResponse.staff_profile.approved_travelers ??
            apiResponse.approved_travelers,
        }
      : undefined,

    
    parent: apiResponse.parent,

    
    user_id: apiResponse.id,
    first_name: apiResponse.staff_profile?.first_name || '',
    middle_name: apiResponse.staff_profile?.middle_name || '',
    last_name: apiResponse.staff_profile?.last_name || '',
    gender: apiResponse.staff_profile?.gender,
    date_of_birth: apiResponse.staff_profile?.date_of_birth,
    employee_code: apiResponse.staff_profile?.employee_code || '',
    branch_code: apiResponse.staff_profile?.branch_code || '',
    remark: apiResponse.staff_profile?.remark,
    identity: apiResponse.staff_profile?.identity,
    identity_name: apiResponse.staff_profile?.identity_name,
    passport_number: apiResponse.staff_profile?.passport_number,
    passport_expiry_date: apiResponse.staff_profile?.passport_expiry_date,
    issue_date: apiResponse.staff_profile?.issue_date,
    nationality: apiResponse.staff_profile?.nationality,
    
    national_name: apiResponse.staff_profile?.national_name,
    national_number: apiResponse.staff_profile?.national_number,
    national_expiry_date: apiResponse.staff_profile?.national_expiry_date,
    national_issue_date: apiResponse.staff_profile?.national_issue_date,
    
    iqama_name: apiResponse.staff_profile?.iqama_name,
    iqama_number: apiResponse.staff_profile?.iqama_number,
    iqama_expiry_date: apiResponse.staff_profile?.iqama_expiry_date,
    iqama_issue_date: apiResponse.staff_profile?.iqama_issue_date,
    
    saudi_national: apiResponse.staff_profile?.saudi_national,
    corporate_ids: apiResponse.staff_profile?.corporate_ids,
    title_id: apiResponse.staff_profile?.title_id,
    role_id: apiResponse.staff_profile?.role_id,
    is_approver_required:
      apiResponse.is_approver_required ??
      apiResponse.staff_profile?.is_approver_required ??
      employeeApprovers.length > 0,
    can_be_approver: Boolean(
      apiResponse.can_be_approver ??
        apiResponse.staff_profile?.can_be_approver ??
        false
    ),
    approvers: employeeApprovers,
    employee_approvers: employeeApprovers,
    seat_preference:
      apiResponse.staff_profile?.seat_preference ?? apiResponse.seat_preference ?? null,
    meal_preference:
      apiResponse.staff_profile?.meal_preference ?? apiResponse.meal_preference ?? null,
    frequent_flyers: Array.isArray(apiResponse.frequent_flyers)
      ? apiResponse.frequent_flyers
      : [],
    status: apiResponse.is_active ? 'active' : 'inactive',
  };
}
