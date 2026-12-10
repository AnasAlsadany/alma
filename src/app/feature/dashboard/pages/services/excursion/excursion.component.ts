import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-excursion',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="excursion"
    chartTitleKey="DASHBOARD.TOP_LOCATIONS"
    tableTitleKey="DASHBOARD.TOP_COVERAGE"
    tableMode="coverage"
    [showAdvanceBooking]="false"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcursionComponent {}
