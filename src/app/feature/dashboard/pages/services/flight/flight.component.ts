import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-flight',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="flight"
    chartTitleKey="DASHBOARD.TOP_AIRLINES"
    tableTitleKey="DASHBOARD.TOP_ROUTES"
    [showAdvanceBooking]="true"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlightComponent {}
