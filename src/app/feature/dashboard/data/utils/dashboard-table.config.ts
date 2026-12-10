import { TableConfig } from 'shared/components/tables/custom-table/custom-table.component';

export function createDashboardTableConfig(
  overrides: Partial<TableConfig> = {},
): TableConfig {
  return {
    title: '',
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    showPageSizeSelector: false,
    pageSize: 10,
    ...overrides,
  };
}
