import type { TemplateRef } from '@angular/core';
import type { TableColumn } from 'shared/components/tables/custom-table/custom-table.component';

export const INVOICE_PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 15, label: '15' },
  { value: 20, label: '20' },
];

export const ADMIN_INVOICE_COLUMNS: TableColumn[] = [
  { key: 'invoice_number', label: 'INVOICE_ID' },
  { key: 'corporate_name', label: 'CORPORATE_NAME' },
  { key: 'traveler_name', label: 'TRAVELER_NAME' },
  { key: 'service_type', label: 'SERVICE_TYPE' },
  { key: 'amount', label: 'AMOUNT' },
  { key: 'payment_status_label', label: 'PAYMENT_STATUS' },
];

export const CORPORATE_INVOICE_COLUMNS: TableColumn[] = [
  { key: 'invoice_number', label: 'INVOICE_ID' },
  { key: 'confirmation_number', label: 'CONFIRMATION_NUMBER' },
  { key: 'invoice_type_label', label: 'INVOICE_TYPE' },
  { key: 'service_type', label: 'SERVICE_TYPE' },
  { key: 'traveler_name', label: 'TRAVELER_NAME' },
  { key: 'booking_id', label: 'BOOKING_ID' },
  { key: 'amount', label: 'AMOUNT' },
  { key: 'invoice_date', label: 'DUE_DATE' },
  { key: 'payment_status_label', label: 'PAYMENT_STATUS' },
];

export function getInvoiceColumns(isAdmin: boolean): TableColumn[] {
  return isAdmin ? [...ADMIN_INVOICE_COLUMNS] : [...CORPORATE_INVOICE_COLUMNS];
}

export function attachPaymentStatusTemplate(
  columns: TableColumn[],
  template: TemplateRef<{ $implicit: Record<string, unknown> }>,
): TableColumn[] {
  return columns.map((column) =>
    column.key === 'payment_status_label' ? { ...column, customTemplate: template } : column,
  );
}
