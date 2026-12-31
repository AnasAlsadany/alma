export interface EmployeeCostCenter {
  id: number;
  code?: string;
  name?: string;
  budget?: string;
  amount?: string;
}

export interface EmployeeTravelPolicyAssignment {
  id: number;
  name?: string;
  policy_type?: string;
  business_types?: string[];
  assigned_via?: string;
}

export interface EmployeeInvoiceProfile {
  id: number;
  display_name?: string;
  billing_entity_name?: string;
  billing_entity_code?: string;
  billing_address?: string;
  currency?: string;
  commercial_registry_number?: string;
  vat_number?: string;
  tax_description?: string;
  address_summary?: string;
  logo_url?: string | null;
  contact_work_email?: string;
}

export interface Employee {
  
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image?: string | null;
  role: string;
  parent_id?: number;
  is_active: boolean;
  otp?: string | null;
  otp_code?: string | null;
  otp_expires_at?: string | null;
  otp_attempts: number;
  otp_verified_at?: string | null;
  type?: string | null;
  created_at: string;
  updated_at: string;
  classification_id?: number | null;
  grade_id?: number | null;
  cost_center_id?: number | null;
  can_be_approver?: boolean;

  
  staff_profile?: {
    id: number;
    user_id: number;
    profile_picture?: string | null;
    first_name: string;
    middle_name?: string;
    last_name: string;
    gender?: string;
    date_of_birth?: string;
    phone_number: string;
    email: string;
    employee_code: string;
    branch_code: string;
    remark?: string;
    identity?: string;
    identity_name?: string;
    passport_number?: string;
    passport_expiry_date?: string;
    passport_name?: string;
    passport_country_id?: string | null;
    issue_date?: string;
    
    national_name?: string;
    national_number?: string;
    national_expiry_date?: string;
    national_issue_date?: string;
    
    iqama_name?: string;
    iqama_number?: string;
    iqama_expiry_date?: string;
    iqama_issue_date?: string;
    iqama_country_id?: string | null;
    corporate_ids?: any;
    title_id?: number;
    role_id?: number;
    contract_type?: string;
    approved_travelers?: string;
    seat_preference?: string | null;
    meal_preference?: string | null;
    created_at: string;
    updated_at: string;
  };

  
  parent?: {
    id: number;
    name: string;
    email: string;
    phone_number: string;
    profile_image?: string | null;
    role: string;
    parent_id?: number | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    classification_id?: number | null;
  };

  
  user_id?: number;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  gender?: string;
  date_of_birth?: string;
  employee_code?: string;
  branch_code?: string;
  remark?: string;
  identity?: string;
  identity_name?: string;
  passport_number?: string;
  passport_expiry_date?: string;
  passport_name?: string;
  passport_country_id?: string | null;
  issue_date?: string;
  
  national_name?: string;
  national_number?: string;
  national_expiry_date?: string;
  national_issue_date?: string;
  
  iqama_name?: string;
  iqama_number?: string;
  iqama_expiry_date?: string;
  iqama_issue_date?: string;
  
  saudi_national?: boolean;
  corporate_ids?: any;
  title_id?: number;
  role_id?: number;
    nationality?: string;
    contract_type?: string;
    approved_travelers?: string;
    billing_entity?:
      | string
    | {
        invoice_profile?: EmployeeInvoiceProfile | null;
        cost_center?: EmployeeCostCenter | null;
      }
    | null;
  cost_center?: string | EmployeeCostCenter | null;
  invoice_profile?: EmployeeInvoiceProfile | null;
  travel_policy?: string;
  travel_policy_ids?: number[];
  travel_policies?: {
    business?: EmployeeTravelPolicyAssignment | null;
    lta?: EmployeeTravelPolicyAssignment | null;
  } | null;
  classification_info?: { id: number; name: string; description?: string } | null;
  grade_info?: { id: number; name: string } | null;
  classification?: string;
  is_approver_required?: boolean;
  approvers?: EmployeeApprover[];
  employee_approvers?: EmployeeApprover[];
  seat_preferences?: string;
  meal_preferences?: string;
  seat_preference?: string | null;
  meal_preference?: string | null;
  frequent_flyer_airlines?: string;
  frequent_flyer_number?: string;
  frequent_flyers?: import('./employee-preferences.model').EmployeeFrequentFlyer[];
  status?: 'active' | 'inactive';
}

export interface EmployeeApproverUserRef {
  id: number;
  name: string;
  email?: string;
  role?: string;
  profile_image_url?: string;
}

export interface EmployeeApprover {
  id?: number;
  trip_type: string;
  approver_for: string;
  approver_id: number;
  delegate_approver_id?: number | null;
  work_email: string;
  level: number;
  short_haul: boolean;
  long_haul: boolean;
  approver?: EmployeeApproverUserRef;
  delegate_approver?: EmployeeApproverUserRef | null;
}

export interface FormApprover {
  employeeApproverId?: number;
  tripType: string;
  approvalFor: string;
  approver: string | number;
  delegateApprover?: string | number;
  approverName?: string;
  delegateApproverName?: string;
  workEmail: string;
  level: string | number;
  applicableFlightTypes: {
    shortHaul: boolean;
    longHaul: boolean;
  };
}

export interface EmployeeSelectOption {
  id: number;
  name: string;
  email: string;
  employee_code?: string | null;
  can_be_approver?: boolean;
}

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface CreateEmployeeRequest {
  
  name: string;
  email: string;
  password: string;
  role: string;

  
  first_name: string;
  last_name: string;
  employee_code: string;
  branch_code: string;
  phone_number: string;
  gender: string;
  date_of_birth: string;
  identity: string;
  identity_name: string;
  passport_number: string;
  passport_expiry_date: string;
  passport_name?: string;
  passport_country_id?: string | null;
  issue_date: string;
  title_id: number;
  role_id: number;

  
  national_name?: string;
  national_number?: string;
  national_expiry_date?: string;
  national_issue_date?: string;
  
  iqama_name?: string;
  iqama_number?: string;
  iqama_expiry_date?: string;
  iqama_issue_date?: string;
  iqama_country_id?: string | null;

  
  middle_name?: string;
  nationality?: string;
  contract_type?: string;
  approved_travelers?: string;
  billing_entity?: string;
  cost_center_id?: number;
  travel_policy?: string;
  classification?: string;
  classification_id?: number;
  grade_id?: number;
  is_approver_required?: boolean;
  can_be_approver?: boolean;
  approvers?: EmployeeApprover[];
  seat_preferences?: string;
  meal_preferences?: string;
  frequent_flyer_airlines?: string;
  frequent_flyer_number?: string;
  seat_preference?: string | null;
  meal_preference?: string | null;
  frequent_flyers?: Array<{ airline_id: number; number: string }>;
}

export interface UpdateEmployeeRequest extends Partial<CreateEmployeeRequest> {
  status?: 'active' | 'inactive';
  travel_policy_ids?: number[];
}

export interface EmployeeListResponse {
  data: Employee[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
  links: any[];
  next_page_url?: string;
  prev_page_url?: string;
}

export interface SearchEmployeeParams {
  q?: string;
  per_page?: number;
  order_by?: string;
  order_direction?: 'asc' | 'desc';
  page?: number;
}
