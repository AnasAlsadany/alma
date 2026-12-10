import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HolidayFlightBlockView } from '../../../../../services/models/holiday-tabs.models';

@Component({
  selector: 'app-flight-block',
  standalone: true,
  templateUrl: './flight-block.component.html',
  styleUrl: './flight-block.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlightBlockComponent {
  readonly data = input.required<HolidayFlightBlockView>();
}
