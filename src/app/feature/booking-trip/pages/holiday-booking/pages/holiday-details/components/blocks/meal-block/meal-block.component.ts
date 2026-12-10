import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HolidayMealBlockView } from '../../../../../services/models/holiday-tabs.models';

@Component({
  selector: 'app-meal-block',
  standalone: true,
  templateUrl: './meal-block.component.html',
  styleUrl: './meal-block.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MealBlockComponent {
  readonly data = input.required<HolidayMealBlockView>();
}
