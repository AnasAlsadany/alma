export interface Employee {
  id: string;
  name: string;
}

export interface Classification {
  id: number;
  name: string;
  description: string;
  level: string;
  is_active: boolean;
  users: number[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateClassificationRequest {
  name: string;
  description: string;
  level?: string;
  is_active: boolean;
  user_ids: number[];
}

export interface UpdateClassificationRequest {
  name: string;
  description: string;
  level?: string;
  classification_id?: number;
  is_active: boolean;
  user_ids: number[];
}

export interface AssignUsersRequest {
  user_ids: number[];
}

export interface ClassificationListResponse {
  data: Classification[];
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

export interface ClassificationData {
  grade?: string;
  designation?: string;
  employee?: string;
  employees?: string[];
}
