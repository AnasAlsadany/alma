import { Component, Input } from '@angular/core';
import {
  CustomTableComponent,
  TableColumn,
  TableConfig,
} from '../../../../../../shared/components/tables/custom-table/custom-table.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-savers',
  imports: [CustomTableComponent, CommonModule],
  templateUrl: './savers.component.html',
  styleUrl: './savers.component.css',
})
export class SaversComponent {
  @Input() activeTab: string = '';

  topSavers = [
    {
      name: 'Muhammad',
      bookings: 3,
      avgPerBooking: 567,
      totalSpend: 1701,
    },
    {
      name: 'Ahmad',
      bookings: 1,
      avgPerBooking: 6701,
      totalSpend: 6701,
    },
    {
      name: 'Ali',
      bookings: 2,
      avgPerBooking: 1350,
      totalSpend: 2701,
    },
  ];


  saversColumns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true, filterable: false },
    {
      key: 'bookings',
      label: 'No. of Bookings',
      sortable: true,
      filterable: false,
      type: 'number',
    },
    {
      key: 'avgPerBooking',
      label: 'Avg./booking',
      sortable: true,
      filterable: false,
      type: 'number',
    },
    {
      key: 'totalSpend',
      label: 'Total Spend',
      sortable: true,
      filterable: false,
      type: 'number',
    },
  ];

  // Lightweight config for better performance
  config: TableConfig = {
    title: '',
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    showPageSizeSelector: false,
    pageSize: 10,
  };
}
