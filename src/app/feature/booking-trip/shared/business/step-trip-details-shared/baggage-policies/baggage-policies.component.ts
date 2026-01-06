import { Component, input, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';



export interface BaggagePolicy {
  route: string;
  title?: string;
  description?: string;
  table?: {
    headers: string[];
    rows: { time: string; policy: string }[];
  };
  links?: { text: string; href: string }[];
}
@Component({
  selector: 'app-baggage-policies',
  imports: [TranslateModule],
  templateUrl: './baggage-policies.component.html',
  styleUrl: './baggage-policies.component.css'
})
export class BaggagePoliciesComponent {
  route = input<string>('Jeddah → Dubai');
  policies = input<BaggagePolicy[]>([


    {
      route: 'Jeddah → Dubai',
      description: 'The following apply for cancellations or changes to purchased baggage allowance:',
      table: {
        headers: ['Time', 'Policy'],
        rows: [
          { time: 'Anytime', policy: 'Non-refundable (cannot be canceled)' },
          { time: 'Before Departure', policy: 'Refundable with fee' },
        ]
      }
    },
     {
      route: 'Jeddah → Dubai',
      description: 'The following apply for cancellations or changes to purchased baggage allowance:',
      table: {
        headers: ['Time', 'Policy'],
        rows: [
          { time: 'Anytime', policy: 'Non-refundable (cannot be canceled)' },
          { time: 'Before Departure', policy: 'Refundable with fee' },
        ]
      }
    },
    {
      route: 'Purchase Confirmation for Additional Baggage',
      description: 'For the Jeddah–Dubai route: Please refer to your notifications to verify the status of your additional baggage purchase.',
      links: [
        { text: 'almatravel.co', href: '#' }
      ]
    },
    {
      route: 'Guidelines for Special Luggage',
      description: 'Different airlines may have unique rules for special items like musical instruments, sports gear, and oversized items. For anything beyond standard baggage (e.g., backpacks and suitcases), we recommend reviewing the airline\'s policies or contacting their support directly before your trip.'
    }
  ]);

}
