import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-holidays',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="holiday_package"
    chartTitleKey="DASHBOARD.TOP_PACKAGES"
    tableTitleKey="DASHBOARD.TOP_LOCATIONS"
    tableMode="countries"
    [showAdvanceBooking]="false"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HolidaysComponent {}
