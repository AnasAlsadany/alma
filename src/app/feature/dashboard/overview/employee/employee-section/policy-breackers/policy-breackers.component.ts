import { Component, Input } from '@angular/core';
import { TableColumn, TableConfig, CustomTableComponent } from '../../../../../../shared/components/tables/custom-table/custom-table.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-policy-breackers',
  imports: [CustomTableComponent, CommonModule],
  templateUrl: './policy-breackers.component.html',
  styleUrl: './policy-breackers.component.css'
})
export class PolicyBreackersComponent {

  @Input() activeTab: string = '';


  topPolicyBreakers = [
    {
      name: 'Sarah',
      bookings: 2,
      violations: 3,
      totalSpend: 1200
    },
    {
      name: 'Omar',
      bookings: 1,
      violations: 2,
      totalSpend: 800
    },
    {
      name: 'Fatima',
      bookings: 3,
      violations: 1,
      totalSpend: 1500
    }
  ];


  // Columns for Top Policy Breakers
  breakersColumns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true, filterable: false },
    { key: 'bookings', label: 'No. of Bookings', sortable: true, filterable: false, type: 'number' },
    { key: 'violations', label: 'Violations', sortable: true, filterable: false, type: 'number' },
    { key: 'totalSpend', label: 'Total Spend', sortable: true, filterable: false, type: 'number' }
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
