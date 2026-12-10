import {
  TableColumn,
  TableConfig,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import { SelectOption } from '../../../../shared/components/inputs/select-input/select-input.component';

export const EMAIL_TEMPLATE_COLUMNS: TableColumn[] = [
  { key: 'no', label: 'EMAIL_TEMPLATE.NO', sortable: true },
  { key: 'title', label: 'EMAIL_TEMPLATE.TITLE_COL', sortable: true },
  { key: 'subject', label: 'EMAIL_TEMPLATE.SUBJECT', sortable: true },
];

export const EMAIL_TEMPLATE_TABLE_CONFIG: TableConfig = {
  showSearch: false,
  showBulkActions: false,
  showPagination: false,
  showColumnFilters: false,
  showPageSizeSelector: false,
  showRowSelection: false,
};

export const PAGE_SIZE_OPTIONS: SelectOption[] = [
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 25, label: '25' },
  { value: 50, label: '50' },
];

export const DEFAULT_PAGE_SIZE = 10;
