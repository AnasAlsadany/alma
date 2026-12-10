import {
  TableColumn,
  TableConfig,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import { SelectOption } from '../../../../shared/components/inputs/select-input/select-input.component';

export const LABEL_TABLE_COLUMNS: TableColumn[] = [
  { key: 'labelKey', label: 'LABEL_MANAGEMENT.LABEL_KEY', sortable: true },
  { key: 'labelValue', label: 'LABEL_MANAGEMENT.LABEL_VALUE', sortable: true },
  { key: 'labelType', label: 'LABEL_MANAGEMENT.LABEL_TYPE', sortable: true },
];

export const LABEL_TABLE_CONFIG: TableConfig = {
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
