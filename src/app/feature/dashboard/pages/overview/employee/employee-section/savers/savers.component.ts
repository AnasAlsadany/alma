import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  CustomTableComponent,
  TableColumn,
} from '../../../../../../../shared/components/tables/custom-table/custom-table.component';
import { createDashboardTableConfig } from '../../../../../data/utils/dashboard-table.config';
import { DashboardFacade } from '../../../../../facade/dashboard.facade';

@Component({
  selector: 'app-savers',
  imports: [CustomTableComponent],
  templateUrl: './savers.component.html',
  styleUrl: './savers.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaversComponent {
  private readonly facade = inject(DashboardFacade);

  readonly topSavers = computed(() =>
    (this.facade.overview()?.employees?.top_savers ?? []).map((item) => ({
      name: item.name,
      bookings: item.bookings_count,
      avgPerBooking: item.avg_per_booking,
      totalSpend: item.total_spend,
    })),
  );

  readonly saversColumns: TableColumn[] = [
    { key: 'name', label: 'DASHBOARD.NAME', sortable: true, filterable: false },
    {
      key: 'bookings',
      label: 'DASHBOARD.NO_OF_BOOKINGS',
      sortable: true,
      filterable: false,
      type: 'number',
    },
    {
      key: 'avgPerBooking',
      label: 'DASHBOARD.AVG_PER_BOOKING',
      sortable: true,
      filterable: false,
      type: 'number',
    },
    {
      key: 'totalSpend',
      label: 'DASHBOARD.TOTAL_SPEND',
      sortable: true,
      filterable: false,
      type: 'number',
    },
  ];

  readonly config = createDashboardTableConfig();
}
