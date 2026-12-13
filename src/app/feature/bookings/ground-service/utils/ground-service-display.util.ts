import type { TableColumn } from '../../../../shared/components/tables/custom-table/custom-table.component';

export const GROUND_SERVICE_EMPTY_DISPLAY = '-';

export function formatGroundServiceValue(value: unknown): string {
  if (value == null) {
    return GROUND_SERVICE_EMPTY_DISPLAY;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return GROUND_SERVICE_EMPTY_DISPLAY;
  }
  return String(value);
}

export function withGroundServiceEmptyDash(columns: TableColumn[]): TableColumn[] {
  return columns.map((column) =>
    column.customTemplate || column.formatter
      ? column
      : {
          ...column,
          formatter: (value: unknown) => formatGroundServiceValue(value),
        },
  );
}
