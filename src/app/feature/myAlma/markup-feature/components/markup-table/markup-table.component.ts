import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import {
  CustomTableComponent,
  TableColumn,
  TableAction,
  TableConfig,
} from '../../../../../shared/components/tables/custom-table/custom-table.component';
import type { MarkupRow, MarkupTableColumn } from '../../models/markup.model';

@Component({
  selector: 'app-markup-table',
  standalone: true,
  imports: [CustomTableComponent],
  templateUrl: './markup-table.component.html',
  styleUrl: './markup-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkupTableComponent {
  readonly data = input.required<MarkupRow[]>();
  readonly columns = input.required<MarkupTableColumn[]>();
  readonly loading = input<boolean>(false);
  readonly emptyMessage = input<string>('No data available');
  readonly actions = input<TableAction[]>([]);
  readonly rowAction = output<{ action: TableAction; row: MarkupRow }>();
  readonly tableConfig: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    showRowSelection: false,
  };

  readonly wrappedActions = computed(() => {
    const list = this.actions();
    return list.map((a) => ({
      ...a,
      action: (row: MarkupRow) => this.rowAction.emit({ action: a, row }),
    }));
  });

  getTableColumns(cols: MarkupTableColumn[]): TableColumn[] {
    return cols.map((c) => ({
      key: c.key,
      label: c.label,
      sortable: c.sortable ?? false,
    }));
  }

  cellValue(row: MarkupRow, key: string): string {
    const value = (row as unknown as Record<string, unknown>)[key];
    if (value === undefined || value === null || value === '') {
      return '-';
    }
    return String(value);
  }
}
