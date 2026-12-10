import { Component, input, signal, output, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FirstTwoWordsPipe } from 'shared/pipes/first-two-words.pipe';
import { DatePipe } from '@angular/common';
import { resolveIsInPolicy } from '../../../utils/travel-policy.util';

@Component({
  selector: 'app-trip-details-card',
  imports: [TranslateModule, FirstTwoWordsPipe, DatePipe],
  templateUrl: './trip-details-card.component.html',
  styleUrl: './trip-details-card.component.css'
})
export class TripDetailsCardComponent {
  flight = input.required<any>(); // FlightSegment type if you have it
  dropdown = input<boolean>(false);
  title = input <string>('FLIGHT_BOOKING.DESTINATION'); // FlightSegment type if you have it
  index = input<number | null>(null); // Index for multi-city trips
  isRoundTrip = input<boolean>(false); // Is this a round trip flight

  /** Emits when the back / change fare icon button is clicked (when dropdown is false) */
  readonly backClick = output<void>();

  isOpen = signal(false);

  readonly showInPolicy = computed(() => {
    const flight = this.flight();
    const fromResolver = resolveIsInPolicy(flight);
    if (fromResolver !== undefined) {
      return fromResolver;
    }
    return flight?.status?.inPolicy === true;
  });

  readonly isRefundable = computed(() => {
    const flight = this.flight();
    if (flight?.refundable === true) {
      return true;
    }
    if (flight?.refundable === false) {
      return false;
    }
    return flight?.status?.isRefundable === true;
  });

  toggleAccordion() {
    if (this.dropdown()) {
      this.isOpen.update(v => !v);
    }
  }

  onBackClick(): void {
    this.backClick.emit();
  }
}
