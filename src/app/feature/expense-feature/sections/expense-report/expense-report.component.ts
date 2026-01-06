import { Component } from '@angular/core';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from 'shared/components/tables/custom-table/custom-table.component';
import {
  PaginationComponent,
  PaginationData,
} from 'shared/components/pagination';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { TranslateModule } from '@ngx-translate/core';
import { NoReportsComponent } from 'shared/svg/no-reports/no-reports.component';

@Component({
  selector: 'app-expense-report',
  imports: [
    CustomTableComponent,
    PaginationComponent,
    NoDataComponent,
    TranslateModule,
  ],
  templateUrl: './expense-report.component.html',
  styleUrl: './expense-report.component.css',
})
export class ExpenseReportComponent {
  data: any[] = [];
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    showRowSelection: false,
    showColumnFilters: false,
  };
  NoReportsComponent = NoReportsComponent;

  paginationData: PaginationData = {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 100,
  };
  onPageChange(page: number): void {
    this.paginationData.current_page = page;
  }
}
