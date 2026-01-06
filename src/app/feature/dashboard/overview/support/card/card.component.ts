import { Component } from '@angular/core';
import { CustomCardComponent } from "../../../../../shared/components/cards/custom-card/custom-card.component";

@Component({
  selector: 'app-card',
  imports: [CustomCardComponent],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css'
})
export class CardComponent {
  timePeriod = 'In the last 7 days';
  data = {
    support: {
      conciergeTotalRequest: 35,
      conciergeResponseTime: 0,
      conciergeClosedRequest: 35,
      modification: 32,
      growthRate: 8.5
    },

  }
}
