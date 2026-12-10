import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HolidayActivityBlockView } from '../../../../../services/models/holiday-tabs.models';

@Component({
  selector: 'app-activity-block',
  standalone: true,
  templateUrl: './activity-block.component.html',
  styleUrl: './activity-block.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityBlockComponent {
  readonly data = input.required<HolidayActivityBlockView>();
}
