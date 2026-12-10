import { Component, input, output } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import type { ModifyRequestFlightSegment } from '../../mock/modify-my-trip.mock';

@Component({
  selector: 'app-modify-flight-segment-card',
  standalone: true,
  imports: [TitleCasePipe, TranslateModule],
  templateUrl: './modify-flight-segment-card.component.html',
  styleUrl: './modify-flight-segment-card.component.css',
})
export class ModifyFlightSegmentCardComponent {
  readonly segment = input.required<ModifyRequestFlightSegment>();
  readonly showChangeButton = input<boolean>(true);
  readonly changeClick = output<void>();

  getRoute(seg: ModifyRequestFlightSegment): string {
    const from = `${seg.departure.city} (${seg.departure.airportCode})`;
    const to = `${seg.arrival.city} (${seg.arrival.airportCode})`;
    return `${from} → ${to}`;
  }

  getTimeRange(seg: ModifyRequestFlightSegment): string {
    return `${seg.departure.time} - ${seg.arrival.time}`;
  }

  onChange(): void {
    this.changeClick.emit();
  }
}
