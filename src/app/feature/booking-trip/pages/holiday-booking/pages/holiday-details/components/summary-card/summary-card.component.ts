import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HolidaySummaryDay } from '../../../../services/models/holiday-tabs.models';

@Component({
  selector: 'app-summary-card',
  standalone: true,
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryCardComponent {
  readonly day = input.required<HolidaySummaryDay>();
}
