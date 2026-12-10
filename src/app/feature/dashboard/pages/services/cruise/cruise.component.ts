import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-cruise',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="cruise"
    chartTitleKey="DASHBOARD.TOP_CRUISE_LINES"
    tableTitleKey="DASHBOARD.TOP_ROUTES"
    [showAdvanceBooking]="true"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseComponent {}
