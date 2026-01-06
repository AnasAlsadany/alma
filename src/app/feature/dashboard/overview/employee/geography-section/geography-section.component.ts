import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CustomTableComponent, TableColumn, TableConfig } from "../../../../../shared/components/tables/custom-table/custom-table.component";

@Component({
  selector: 'app-geography-section',
  imports: [CustomTableComponent],
  templateUrl: './geography-section.component.html',
  styleUrl: './geography-section.component.css' ,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeographySectionComponent {

  data = {
    countries: [
      { name: 'Saudi Arabia', bookings: 3, totalSpend: '1,701 SAR' },
      { name: 'China', bookings: 1, totalSpend: '6,701 SAR' },
      { name: 'Africa', bookings: 2, totalSpend: '2,701 SAR' },
      { name: 'United States', bookings: 2, totalSpend: '3,200 SAR' },
      { name: 'United Kingdom', bookings: 1, totalSpend: '2,100 SAR' },
    ]
  }
  selectedFilter = 'Top 10 countries';
  countries = this.data.countries;
  columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true, filterable: true },
    { key: 'bookings', label: 'Bookings', sortable: true, filterable: true },
    { key: 'totalSpend', label: 'Total Spend', sortable: true, filterable: true },
  ];
  config: TableConfig = {
    title: 'Top 10 countries',
    showSearch: false,
    showBulkActions: false,
    showPagination: false,
    pageSize: 3,
    showPageSizeSelector: false,
  };


}
