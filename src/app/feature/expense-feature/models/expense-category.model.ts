export type ExpenseCategoryStatus = 'active' | 'inactive';

export interface ExpenseCategoryUi {
  id: number;
  code: number;
  expense_category_name: string;
  notes: string;
  max_limit_per_day: number;
  currency: string;
  status: boolean;
}

export interface ExpenseCategoryApiDto {
  expense_category_id?: number;
  id?: number;
  name?: string;
  expense_category_name?: string;
  notes?: string;
  max_limit_per_day?: number;
  currency?: string;
  code?: number;
  status?: ExpenseCategoryStatus | boolean | string | null;
}
