import { environment } from 'src/environments/environment.development';

export const EXPENSE_API = {
  categories: `${environment.API_URL}/api/v1/expense-categories`,
  policies: `${environment.API_URL}/api/v1/expense-policies`,
  requests: `${environment.API_URL}/api/v1/expense-requests`,
  travelers: `${environment.API_URL}/api/travelers`,
} as const;

export const EXPENSE_ROLE_BASE_PATH = {
  super_admin: '/alma',
  corporate_admin: '/corporate',
  employee: '/staff',
} as const;

export const DEFAULT_PAGE_SIZE = 15;
