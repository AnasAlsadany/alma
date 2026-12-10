import {
  ExpenseCategoryApiDto,
  ExpenseCategoryUi,
} from '../../models/expense-category.model';

export function mapCategoryToUi(item: ExpenseCategoryApiDto): ExpenseCategoryUi {
  const id = Number(item.expense_category_id ?? item.id ?? 0);
  const statusRaw = item.status;
  const status =
    statusRaw === true ||
    statusRaw === 'true' ||
    statusRaw === 'active' ||
    statusRaw === 'ACTIVE';

  return {
    id,
    code: Number(item.code ?? id),
    expense_category_name: item.name ?? item.expense_category_name ?? '',
    notes: item.notes ?? '',
    max_limit_per_day: Number(item.max_limit_per_day ?? 0),
    currency: item.currency ?? 'SAR',
    status: statusRaw === 'inactive' ? false : status,
  };
}
