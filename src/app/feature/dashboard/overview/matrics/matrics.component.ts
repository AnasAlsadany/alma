import { Component } from '@angular/core';
import { CustomCardComponent } from "../../../../shared/components/cards/custom-card/custom-card.component";


@Component({
  selector: 'app-matrics',
  imports: [CustomCardComponent],
  templateUrl: './matrics.component.html',
  styleUrl: './matrics.component.css'
})
export class MatricsComponent {

  timePeriod = 'In the last 7 days';

  data = {
    metrics: {
      totalSavings: 3500,
      totalTransaction: 3500,
      totalSpends: 3500,
      pendingApproval: 40,
      avgAdvanceBooking: 32,
      tripDecline: 24,
      cancelled: 12,
      policyCompliance: 91,
      totalOutOfPolicy: 20,
      totalCarbonEmission: 21,
      avgApprovalTime: 2 ,
      growthRate: -8.5
    },

  }


}
