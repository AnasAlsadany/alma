import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-cab',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="cab"
    chartTitleKey="DASHBOARD.TOP_CAB_TYPES"
    tableTitleKey="DASHBOARD.TOP_CITIES"
    tableMode="cities"
    [showAdvanceBooking]="true"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CabComponent {}
