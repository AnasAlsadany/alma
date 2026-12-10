import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  CustomTableComponent,
  TableColumn,
} from '../../../../../../../shared/components/tables/custom-table/custom-table.component';
import { createDashboardTableConfig } from '../../../../../data/utils/dashboard-table.config';
import { DashboardFacade } from '../../../../../facade/dashboard.facade';

@Component({
  selector: 'app-policy-breackers',
  imports: [CustomTableComponent],
  templateUrl: './policy-breackers.component.html',
  styleUrl: './policy-breackers.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyBreackersComponent {
  private readonly facade = inject(DashboardFacade);

  readonly topPolicyBreakers = computed(() =>
    (this.facade.overview()?.employees?.top_policy_breakers ?? []).map((item) => ({
      name: item.name,
      bookings: item.bookings_count,
      violations: item.out_of_policy_count,
      totalSpend: item.total_spend,
    })),
  );

  readonly breakersColumns: TableColumn[] = [
    { key: 'name', label: 'DASHBOARD.NAME', sortable: true, filterable: false },
    {
      key: 'bookings',
      label: 'DASHBOARD.NO_OF_BOOKINGS',
      sortable: true,
      filterable: false,
      type: 'number',
    },
    {
      key: 'violations',
      label: 'DASHBOARD.VIOLATIONS',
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
