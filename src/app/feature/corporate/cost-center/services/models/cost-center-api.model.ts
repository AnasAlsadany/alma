export interface CostCenterApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: Pagination;
}

export interface CostCenter {
  id: number;
  code: string;
  invoice_profile_id: number;
  invoice_profile: string;
  name: string;
  budget: string;
  amount: string;
  heads: Head[];
  employees: Employee[];
  created_at: string;
  updated_at: string;
}

export interface Head {
  id: number;
  name: string;
  email: string;
}

export interface Employee {
  id: number;
  name: string;
  email: string;
}

export interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

export interface CostCenterListParams {
  per_page: number;
  search: string;
  page: number;
}

export interface InvoiceProfileOption {
  id: number;
  name: string;
}

export interface FormEmployeeOption {
  id: number;
  name: string;
  email: string;
}

export interface CostCenterFormOptionsData {
  invoice_profiles: InvoiceProfileOption[];
  employees: FormEmployeeOption[];
}

export interface CostCenterFormOptionsResponse {
  success: boolean;
  message: string;
  data: CostCenterFormOptionsData;
}

export interface CostCenterPayload {
  code: string;
  invoice_profile_id: number;
  name: string;
  budget: number;
  amount: number;
  heads: number[];
  employees: number[];
}

export interface CreateCostCentersRequest {
  cost_centers: CostCenterPayload[];
}
