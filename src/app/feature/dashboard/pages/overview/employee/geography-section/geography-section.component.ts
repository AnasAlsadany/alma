import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import {
  CustomTableComponent,
  TableColumn,
} from '../../../../../../shared/components/tables/custom-table/custom-table.component';
import { createDashboardTableConfig } from '../../../../data/utils/dashboard-table.config';
import { DashboardFacade } from '../../../../facade/dashboard.facade';

@Component({
  selector: 'app-geography-section',
  imports: [CustomTableComponent, TranslateModule],
  templateUrl: './geography-section.component.html',
  styleUrl: './geography-section.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeographySectionComponent {
  private readonly facade = inject(DashboardFacade);

  readonly countries = computed(() =>
    (this.facade.overview()?.geography ?? []).map((item) => ({
      name: item.country,
      bookings: item.bookings_count,
      totalSpend: item.total_spend,
    })),
  );

  readonly columns: TableColumn[] = [
    { key: 'name', label: 'DASHBOARD.NAME', sortable: true, filterable: true },
    {
      key: 'bookings',
      label: 'DASHBOARD.BOOKINGS',
      sortable: true,
      filterable: true,
    },
    {
      key: 'totalSpend',
      label: 'DASHBOARD.TOTAL_SPEND',
      sortable: true,
      filterable: true,
    },
  ];

  readonly config = createDashboardTableConfig({
    title: 'Top 10 countries',
  });
}
