import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardServicePanelComponent } from '../../../ui/service-panel/dashboard-service-panel.component';

@Component({
  selector: 'app-insurance',
  standalone: true,
  imports: [DashboardServicePanelComponent],
  template: `<app-dashboard-service-panel
    serviceKey="insurance"
    chartTitleKey="DASHBOARD.TOP_INSURANCE_PROVIDERS"
    tableTitleKey="DASHBOARD.TOP_INSURED_CITIES"
    tableMode="cities"
    bookingsColumnKey="DASHBOARD.NO_OF_POLICIES"
    avgColumnKey="DASHBOARD.AVG_PREMIUM"
    [showAdvanceBooking]="false"
  ></app-dashboard-service-panel>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InsuranceComponent {}
