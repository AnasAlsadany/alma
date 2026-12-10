export interface Corporate {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image?: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  corporate_profile: {
    id: number;
    name: string;
    email: string;
    phone_number: string;
    profile_picture_light?: string;
    profile_picture_dark?: string;
    color_theme: string;
    currency: string;
    language: string;
    building_number: string;
    street_name: string;
    district: string;
    city_name: string;
    postal_code: string;
    unit_number: string;
    country_id: number;
    currency_id: number;
    time_zone_id: number;
    remark?: string;
    reg_code?: string;
    created_at: string;
    updated_at: string;
  };
  parent?: {
    id: number;
    name: string;
    email: string;
    phone_number: string;
    profile_image?: string;
    role: string;
    is_active: boolean;
  };
  has_staff_profile: boolean;
  has_parent: boolean;
  profile_completion: number;
  summary: {
    status: 'active' | 'inactive';
    profile_status: 'complete' | 'incomplete';
    employee_code: string;
    branch_code: string;
    full_name: string;
    days_since_created: number;
  };
}

export interface CorporateListResponse {
  current_page: number;
  data: Corporate[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: Array<{
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
  }>;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface CreateCorporateRequest {
  user_id: string;
  name: string;
  email: string;
  currency: string;
  language: string;
  building_number: string;
  street_name: string;
  district: string;
  city_name: string;
  postal_code: string;
  unit_number: string;
  country_id: number;
  currency_id: number;
  time_zone_id: number;
  reg_code?: string;
  phone_number?: string;
  profile_picture_light?: string;
  profile_picture_dark?: string;
  color_theme?: string;
  status?: 'active' | 'inactive';
  is_active?: boolean | number;
}

export interface UpdateCorporateRequest extends Partial<CreateCorporateRequest> {
  id: number;
}
