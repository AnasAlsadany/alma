import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-visa',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="visa"
    chartTitleKey="DASHBOARD.TOP_VISA_PLAN"
    tableTitleKey="DASHBOARD.TOP_COUNTRIES"
    tableMode="countries"
    bookingsTitleKey="DASHBOARD.TOTAL_APPLIED"
    bookingsColumnKey="DASHBOARD.NO_OF_APPLIED"
    [showAdvanceBooking]="false"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisaComponent {}
