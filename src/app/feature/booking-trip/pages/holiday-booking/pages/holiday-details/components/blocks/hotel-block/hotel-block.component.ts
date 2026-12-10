import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HolidayHotelBlockView } from '../../../../../services/models/holiday-tabs.models';

@Component({
  selector: 'app-hotel-block',
  standalone: true,
  templateUrl: './hotel-block.component.html',
  styleUrl: './hotel-block.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HotelBlockComponent {
  readonly data = input.required<HolidayHotelBlockView>();
}
