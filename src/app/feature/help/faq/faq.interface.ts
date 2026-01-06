export interface FAQ {
  id?: number;
  name: string;
  description: string;
  is_active: boolean;
  service?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateFAQRequest {
  name: string;
  description: string;
  is_active: boolean;
  service?: string;
}

export interface UpdateFAQRequest extends CreateFAQRequest {
  id: number;
}

export interface FAQResponse {
  current_page: number;
  data: FAQ[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: PaginationLink[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  page: number | null;
  active: boolean;
}
