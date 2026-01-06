// Code Category Interface
export interface CodeCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  code_providers?: CodeProvider[];
  corporate_codes?: CorporateCode[];
}

// Code Provider Interface
export interface CodeProvider {
  id: number;
  code_category_id: number;
  name: string;
  code: string;
  logo_url?: string;
  website_url?: string;
  contact_email?: string;
  contact_phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  code_category?: CodeCategory;
  corporate_codes?: CorporateCode[];
}

// Corporate Code Interface
export interface CorporateCode {
  id: number;
  corporate_id: number;
  code_category_id: number;
  code_provider_id: number;
  code: string;
  code_name: string;
  description?: string;
  is_active: boolean;
  priority: number;
  commission_rate: string;
  discount_rate: string;
  validity_start_date?: string;
  validity_end_date?: string;
  ppc?: string;
  travel_type?: string;
  promotional_text?: string[];
  excluded_corporate_ids?: number[];
  excluded_corporate_users?: User[];
  created_by: number;
  created_at: string;
  updated_at: string;
  corporate?: Corporate;
  code_category?: CodeCategory;
  code_provider?: CodeProvider;
  creator?: User;
}

// Corporate Interface
export interface Corporate {
  id: number;
  user_id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image?: string;
  role: string;
  parent_id?: number;
  is_active: boolean;
  otp?: string;
  otp_code?: string;
  otp_expires_at?: string;
  otp_attempts: number;
  otp_verified_at?: string;
  type?: string;
  created_at: string;
  updated_at: string;
  classification_id?: number;
  grade_id?: number;
  totp_enabled: boolean;
  totp_verified_at?: string;
  totp_recovery_codes?: string;
  profile_image_url: string;
}

// User Interface
export interface User {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image?: string;
  role: string;
  parent_id?: number;
  is_active: boolean;
  otp?: string;
  otp_code?: string;
  otp_expires_at?: string;
  otp_attempts: number;
  otp_verified_at?: string;
  type?: string;
  created_at: string;
  updated_at: string;
  classification_id?: number;
  grade_id?: number;
  totp_enabled: boolean;
  totp_verified_at?: string;
  totp_recovery_codes?: string;
  profile_image_url: string;
}

// API Response Interfaces
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: PaginationLink[];
  next_page_url?: string;
  path: string;
  per_page: number;
  prev_page_url?: string;
  to: number;
  total: number;
}

export interface PaginationLink {
  url?: string;
  label: string;
  page?: number;
  active: boolean;
}

// Request Interfaces
export interface CreateCodeCategoryRequest {
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface CreateCodeProviderRequest {
  code_category_id: number;
  name: string;
  code: string;
  logo_url?: string;
  website_url?: string;
  contact_email?: string;
  contact_phone?: string;
  is_active?: boolean;
}

export interface CreateCorporateCodeRequest {
  corporate_id: number;
  code_category_id: number;
  code_provider_id: number;
  code: string;
  code_name: string;
  description?: string;
  is_active?: boolean;
  priority?: number;
  commission_rate?: number;
  discount_rate?: number;
  validity_start_date?: string;
  validity_end_date?: string;
}

export interface UpdateCorporateCodeRequest extends Partial<CreateCorporateCodeRequest> {
  id: number;
}
