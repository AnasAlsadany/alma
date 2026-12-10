import { TableColumn, TableConfig } from '../../../shared/components/tables/custom-table/custom-table.component';

export const ASSIGNMENT_COLUMNS: TableColumn[] = [
  { key: 'employee_name', label: 'DELEGATED.EMPLOYEE', sortable: false },
  { key: 'corporate_name', label: 'DELEGATED.COMPANY', sortable: false },
  { key: 'permissions_summary', label: 'DELEGATED.PERMISSIONS', sortable: false },
  { key: 'status_label', label: 'STATUS', sortable: false },
];

export const ASSIGNMENT_TABLE_CONFIG: TableConfig = {
  showSearch: false,
  showBulkActions: false,
  showPagination: false,
  showColumnFilters: false,
  showPageSizeSelector: false,
  showRowSelection: false,
};

export const PERMISSION_LABELS: Record<string, string> = {
  'bookings.manage': 'DELEGATED.PERM_BOOKINGS',
  'policies.manage': 'DELEGATED.PERM_POLICIES',
  'departments.manage': 'DELEGATED.PERM_DEPARTMENTS',
  'approvals.manage': 'DELEGATED.PERM_APPROVALS',
  'wallet.view': 'DELEGATED.PERM_WALLET',
  'reports.view': 'DELEGATED.PERM_REPORTS',
  'concierge.manage': 'DELEGATED.PERM_CONCIERGE',
};
