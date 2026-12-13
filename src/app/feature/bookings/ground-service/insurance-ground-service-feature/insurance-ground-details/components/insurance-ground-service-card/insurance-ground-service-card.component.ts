import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { GroundServiceDashPipe } from '../../../../utils/ground-service-dash.pipe';

export interface InsuranceGroundServiceCardData {
  providerName: string;
  providerLogo: string;
  startDate: string;
  endDate: string;
  refundPolicy: string;
  policyStatus: string;
  price?: number;
}

@Component({
  selector: 'app-insurance-ground-service-card',
  standalone: true,
  imports: [TranslateModule, RouterModule, GroundServiceDashPipe],
  templateUrl: './insurance-ground-service-card.component.html',
  styleUrl: './insurance-ground-service-card.component.css',
})
export class InsuranceGroundServiceCardComponent {
  title = input<string>('GROUND_SERVICE.INSURANCE_SUMMARY');
  insuranceData = input.required<InsuranceGroundServiceCardData>();
  viewDetailsLink = input<string | null>(null);
  cancellationRequest = input<boolean>(false);
}
