import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-esim',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="esim"
    chartTitleKey="DASHBOARD.TOP_CITIES"
    tableTitleKey="DASHBOARD.TOP_CITIES"
    tableMode="cities"
    [showAdvanceBooking]="false"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsimComponent {}
