import { HttpParams } from '@angular/common/http';
import {
  DEFAULT_PAGE_SIZE,
  EXPENSE_ROLE_BASE_PATH,
} from '../constants/expense-api.constants';

export interface ApiErrorBody {
  error?: {
    message?: string;
  };
}

export type ExpenseUserRole = keyof typeof EXPENSE_ROLE_BASE_PATH | string;

export function extractApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const message = (error as ApiErrorBody)?.error?.message;
  return message?.trim() ? message : fallback;
}

export function resolveExpenseRoleBasePath(role?: string | null): string {
  if (role === 'super_admin') {
    return EXPENSE_ROLE_BASE_PATH.super_admin;
  }
  if (role === 'corporate_admin') {
    return EXPENSE_ROLE_BASE_PATH.corporate_admin;
  }
  return EXPENSE_ROLE_BASE_PATH.employee;
}

export function isSuperAdmin(role?: string | null): boolean {
  return role === 'super_admin';
}

export function isCorporateAdmin(role?: string | null): boolean {
  return role === 'corporate_admin';
}

export function isEmployee(role?: string | null): boolean {
  return role === 'employee';
}

/** Formats ISO/API date values to DD/MM/YYYY for table/details display. */
export function formatExpenseDisplayDate(value?: string | null): string {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/** Converts a date-like value to YYYY-MM-DD for API filters. */
export function toExpenseApiDate(value?: string | null): string {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatExpenseStatusLabel(status: string): string {
  if (!status) {
    return '';
  }

  return status
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function resolveExpenseStatusClass(status: string): string {
  if (!status) {
    return '';
  }

  const normalized = status.toLowerCase();

  if (normalized.includes('pending')) return 'status-pending';
  if (normalized.includes('reject')) return 'status-rejected';
  if (normalized.includes('time out') || normalized.includes('timeout')) {
    return 'status-modified';
  }
  if (normalized.includes('modif')) return 'status-modified';
  if (normalized.includes('paid')) return 'status-paid';
  if (normalized.includes('accept') || normalized.includes('approv')) {
    return 'status-accepted';
  }
  return '';
}

export interface ExpenseQueryFilterInput {
  serviceType?: string;
  searchTerm?: string;
  dateRange?: string;
  dateFrom?: string;
  dateTo?: string;
}

export function applyExpenseQueryFilters<T extends object>(
  filters: T,
  input: ExpenseQueryFilterInput,
): T {
  const next = filters as T & {
    service_type?: string;
    search?: string;
    date_range?: string;
    date_from?: string;
    date_to?: string;
  };

  if (input.serviceType) {
    next.service_type = input.serviceType;
  }

  if (input.searchTerm?.trim()) {
    next.search = input.searchTerm.trim();
  }

  if (input.dateRange === 'custom') {
    const dateFrom = toExpenseApiDate(input.dateFrom);
    const dateTo = toExpenseApiDate(input.dateTo);
    if (dateFrom && dateTo) {
      next.date_range = 'custom';
      next.date_from = dateFrom;
      next.date_to = dateTo;
    }
  } else if (input.dateRange) {
    next.date_range = input.dateRange;
  }

  return next;
}

export function buildHttpParamsFromFilters(
  filters: Record<string, string | number | boolean | null | undefined>,
  options?: { ensurePerPage?: boolean },
): HttpParams {
  let params = new HttpParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') {
      return;
    }
    params = params.set(key, String(value));
  });

  if (options?.ensurePerPage !== false && !params.has('per_page')) {
    params = params.set('per_page', String(DEFAULT_PAGE_SIZE));
  }

  return params;
}
