import { Component, Input } from '@angular/core';
import { PaymentTypes } from '../../../../../config/client-details.interface';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { CustomTableComponent, TableAction, TableColumn, TableConfig } from "../../../../../shared/components/tables/custom-table/custom-table.component";

@Component({
  selector: 'app-payment-type',
  imports: [CommonModule, TranslateModule, CustomTableComponent],
  templateUrl: './payment-type.component.html',
  styleUrls: ['./payment-type.component.css' , '../client-details.component.css']
})
export class PaymentTypeComponent {
  @Input() clientDetails!: PaymentTypes;

  paymentTypeColumns: TableColumn[] = [
    { key: 'bookingType', label: 'Booking Type', sortable: true, filterable: false },
    { key: 'services', label: 'Services', sortable: true, filterable: false },
    { key: 'typeOfPayment', label: 'Type of Payment', sortable: true, filterable: false },
    { key: 'billingEntity', label: 'Billing Entity', sortable: true, filterable: false },
    { key: 'limit', label: 'Limit', sortable: true, filterable: false },
  ];

  paymentTypeColumnsDefault: TableColumn[] = [
    { key: 'bookingType', label: 'Booking Type', sortable: true, filterable: false },
    { key: 'services', label: 'Services', sortable: true, filterable: false },
    { key: 'typeOfPayment', label: 'Type of Payment', sortable: true, filterable: false },
    { key: 'limit', label: 'Limit', sortable: true, filterable: false },
  ];

  paymentTypeActions: TableAction[] = [
    { label: '', icon: 'edit', class: 'btn-secondary', action: (row) => this.editPaymentType(row) },
    { label: '', icon: 'delete', class: 'btn-danger', action: (row) => this.deletePaymentType(row) },
  ];

  tableConfig: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [10, 25, 50]
  };


  editPaymentType(row: any) {
    // Implement edit payment type logic
  }
  deletePaymentType(row: any) {
    // Implement delete payment type logic
  }
  viewPaymentType(row: any) {
    // Implement view payment type logic
  }
  exportPaymentType(row: any) {
    // Implement export payment type logic
  }
  activatePaymentType(row: any) {
    // Implement activate payment type logic
  }
  deactivatePaymentType(row: any) {
    // Implement deactivate payment type logic
  }
  suspendPaymentType(row: any) {
    // Implement suspend payment type logic
  }


}
