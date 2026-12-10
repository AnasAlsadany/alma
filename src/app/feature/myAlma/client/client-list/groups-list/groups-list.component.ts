import {
  Component,
  ViewChild,
  TemplateRef,
  Output,
  EventEmitter,
  OnInit,
  ChangeDetectionStrategy,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../../../shared/components/tables/custom-table/custom-table.component';
import { NoDataComponent } from "../../../../../shared/components/no-data/no-data.component";
import { ClientNotfoundComponent } from '../../../../../shared/svg/client-notfound/client-notfound.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-groups-list',
  imports: [CustomTableComponent, NoDataComponent, TranslateModule],
  templateUrl: './groups-list.component.html',
  styleUrls: ['./groups-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class GroupsListComponent implements OnInit {
  @ViewChild('statusTemplate') statusTemplate!: TemplateRef<any>;
  @ViewChild('creditLimitTemplate') creditLimitTemplate!: TemplateRef<any>;
  @Output() noData = new EventEmitter<boolean>();

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkNoData();
  }

  checkNoData() {
    const hasNoData = this.data().length === 0;
    this.noData.emit(hasNoData);
  }

  data = signal<any[]>([]);
  ClientNotfoundComponent = ClientNotfoundComponent;

  columns: TableColumn[] = [
    {
      key: 'corporateName',
      label: 'Corporate Name',
      sortable: true,
      filterable: true,
      width: '200px',
    },
    {
      key: 'country',
      label: 'Country',
      sortable: true,
      filterable: true,
      width: '120px',
    },
    {
      key: 'contactPerson',
      label: 'Contact Person',
      sortable: true,
      filterable: true,
      width: '150px',
    },
    {
      key: 'createdOn',
      label: 'Created On',
      sortable: true,
      filterable: true,
      width: '120px',
      type: 'date',
    },
    {
      key: 'creditLimit',
      label: 'Credit Limit',
      sortable: true,
      filterable: true,
      width: '130px',
      type: 'number',
      align: 'right',
      customTemplate: this.creditLimitTemplate,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterable: true,
      width: '100px',
      align: 'center',
      customTemplate: this.statusTemplate,
    },
  ];

  actions: TableAction[] = [
    {
      label: '',
      icon: 'edit',
      class: 'btn-secondary',
      action: (row: any) => this.editRow(row),
    },
    {
      label: '',
      icon: 'view',
      class: 'btn-secondary',
      action: (row: any) => this.viewRow(row),
    },
    {
      label: '',
      icon: 'delete',
      class: 'btn-danger',
      action: (row: any) => this.deleteRow(row),
    },
  ];

  config: TableConfig = {
    title: 'Client Management',
    showSearch: true,
    showBulkActions: true,
    showPagination: true,
    pageSize: 10,
    pageSizeOptions: [5, 10, 25, 50],
    showPageSizeSelector: true,
    showRowSelection: true,
    showColumnFilters: true,
    customFilters: [
      {
        key: 'status',
        label: 'Status Filter',
        options: [
          { label: 'All Status', value: '' },
          { label: 'Active', value: 'Active' },
          { label: 'Inactive', value: 'Inactive' },
          { label: 'Pending', value: 'Pending' },
          { label: 'Suspended', value: 'Suspended' },
        ],
      },
      {
        key: 'country',
        label: 'Country Filter',
        options: [
          { label: 'All Countries', value: '' },
          { label: 'Egypt', value: 'Egypt' },
          { label: 'Saudi Arabia', value: 'Saudi Arabia' },
          { label: 'UAE', value: 'UAE' },
          { label: 'Qatar', value: 'Qatar' },
          { label: 'Kuwait', value: 'Kuwait' },
          { label: 'Bahrain', value: 'Bahrain' },
          { label: 'Oman', value: 'Oman' },
          { label: 'Lebanon', value: 'Lebanon' },
          { label: 'Jordan', value: 'Jordan' },
        ],
      },
    ],
    bulkActions: [
      { value: 'delete', label: 'Delete Selected', class: 'text-danger' },
      { value: 'export', label: 'Export Selected', class: 'text-info' },
      { value: 'activate', label: 'Activate Selected', class: 'text-success' },
      {
        value: 'deactivate',
        label: 'Deactivate Selected',
        class: 'text-warning',
      },
      { value: 'suspend', label: 'Suspend Selected', class: 'text-secondary' },
      { value: 'approve', label: 'Approve Selected', class: 'text-primary' },
    ],
  };

  editRow(row: any) {
    // Add your edit logic here
    // Example: this.router.navigate(['/clients/edit', row.clientId]);
  }

  viewRow(row: any) {
    // Navigate to client details page
    this.router.navigate(['/alma/client/details', row.clientId]);
  }

  deleteRow(row: any) {

  }

  // Event handlers for table interactions
  onRowClick(row: any) {
    // Handle row click
  }

  onRowSelect(selectedRows: any[]) {
    // Handle row selection
  }

  onPageChange(pagination: any) {
    // Handle page change
  }

  onSortChange(sort: any) {
    // Handle sort change
  }

  onFilterChange(filters: any) {
    // Handle filter change
  }

  onBulkAction(bulkAction: any) {
    switch (bulkAction.action) {
      case 'delete':
        this.bulkDelete(bulkAction.selectedRows);
        break;
      case 'export':
        this.bulkExport(bulkAction.selectedRows);
        break;
      case 'activate':
        this.bulkActivate(bulkAction.selectedRows);
        break;
      case 'deactivate':
        this.bulkDeactivate(bulkAction.selectedRows);
        break;
      case 'suspend':
        this.bulkSuspend(bulkAction.selectedRows);
        break;
      case 'approve':
        this.bulkApprove(bulkAction.selectedRows);
        break;
      default:
        break;
    }
  }

  // Bulk action methods with confirmations
  bulkDelete(selectedRows: any[]) {

  }

  bulkExport(selectedRows: any[]) {
    try {
      // Create CSV content
      const csvContent = this.generateCSV(selectedRows);
      this.downloadCSV(csvContent, 'clients_export.csv');
    } catch (error) {
      // Handle export error silently or show user-friendly message
    }
  }

  bulkActivate(selectedRows: any[]) {

  }

  bulkDeactivate(selectedRows: any[]) {
    // Handle bulk deactivate
  }

  bulkSuspend(selectedRows: any[]) {

  }

  bulkApprove(selectedRows: any[]) {

  }

  // Helper methods for export functionality
  private generateCSV(clients: any[]): string {
    const headers = [
      'Client ID',
      'Corporate Name',
      'Country',
      'Contact Person',
      'Created On',
      'Credit Limit',
      'Status',
    ];
    const csvRows = [headers.join(',')];

    clients.forEach((client) => {
      const row = [
        client.clientId,
        `"${client.corporateName}"`,
        client.country,
        `"${client.contactPerson}"`,
        client.createdOn,
        client.creditLimit,
        client.status,
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  onAddClient() {
    this.router.navigate(['/alma/client/add-client']);
  }
}
