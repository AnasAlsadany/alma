import { Component, input, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-trip-details-card',
  imports: [TranslateModule],
  templateUrl: './trip-details-card.component.html',
  styleUrl: './trip-details-card.component.css'
})
export class TripDetailsCardComponent {
  flight = input.required<any>(); // FlightSegment type if you have it
  dropdown = input<boolean>(false);
  title = input <string>(); // FlightSegment type if you have it


  isOpen = signal(false);

  toggleAccordion() {
    if (this.dropdown()) {
      this.isOpen.update(v => !v);
    }
  }
}
