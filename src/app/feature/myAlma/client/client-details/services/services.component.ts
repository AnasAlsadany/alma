import { Component, Input } from '@angular/core';
import { Services } from '../../../../../config/client-details.interface';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CustomTableComponent, TableAction, TableColumn, TableConfig } from '../../../../../shared/components/tables/custom-table/custom-table.component';

@Component({
  selector: 'app-services',
  imports: [CommonModule, TranslateModule, CustomTableComponent],
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.css' , '../client-details.component.css']
})
export class ServicesComponent {
  @Input() clientDetails!: Services;
  servicesColumns: TableColumn[] = [
    { key: 'bookingType', label: 'Booking Type', sortable: true, filterable: false },
    { key: 'services', label: 'Services', sortable: true, filterable: false },
    { key: 'status', label: 'Status', sortable: true, filterable: false },
  ];

  tableConfig: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [10, 25, 50]
  };
  servicesActions: TableAction[] = [
    { label: '', icon: 'edit', class: 'btn-secondary', action: (row) => this.editServices(row) },
    { label: '', icon: 'delete', class: 'btn-danger', action: (row) => this.deleteServices(row) },
  ];

  editServices(row: any) {
    // Implement edit services logic
  }
  deleteServices(row: any) {
    // Implement delete services logic
  }
  viewServices(row: any) {
    // Implement view services logic
  }
  exportServices(row: any) {
    // Implement export services logic
  }
  activateServices(row: any) {
    // Implement activate services logic
  }
  deactivateServices(row: any) {
    // Implement deactivate services logic
  }
  suspendServices(row: any) {
    // Implement suspend services logic
  }
  approveServices(row: any) {
    // Implement approve services logic
  }
  rejectServices(row: any) {
    // Implement reject services logic
  }


}
