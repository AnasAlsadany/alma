import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import {
  HolidayActivityBlockView,
  HolidayFlightBlockView,
  HolidayHotelBlockView,
  HolidayItineraryBlockView,
  HolidayItineraryDayView,
  HolidayMealBlockView,
  HolidayTransferBlockView,
} from '../../../../services/models/holiday-tabs.models';
import { FlightBlockComponent } from '../blocks/flight-block/flight-block.component';
import { TransferBlockComponent } from '../blocks/transfer-block/transfer-block.component';
import { HotelBlockComponent } from '../blocks/hotel-block/hotel-block.component';
import { ActivityBlockComponent } from '../blocks/activity-block/activity-block.component';
import { MealBlockComponent } from '../blocks/meal-block/meal-block.component';

@Component({
  selector: 'app-day-card',
  standalone: true,
  imports: [
    FlightBlockComponent,
    TransferBlockComponent,
    HotelBlockComponent,
    ActivityBlockComponent,
    MealBlockComponent,
  ],
  templateUrl: './day-card.component.html',
  styleUrl: './day-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayCardComponent {
  readonly day = input.required<HolidayItineraryDayView>();
  readonly isExpanded = input<boolean>(false);
  readonly expandedChange = output<boolean>();

  readonly internalExpanded = signal(this.isExpanded());

  constructor() {
    effect(() => {
      this.internalExpanded.set(this.isExpanded());
    });
  }

  toggle(): void {
    const newValue = !this.internalExpanded();
    this.internalExpanded.set(newValue);
    this.expandedChange.emit(newValue);
  }

  asFlight(block: HolidayItineraryBlockView): HolidayFlightBlockView {
    return block.data as HolidayFlightBlockView;
  }

  asTransfer(block: HolidayItineraryBlockView): HolidayTransferBlockView {
    return block.data as HolidayTransferBlockView;
  }

  asHotel(block: HolidayItineraryBlockView): HolidayHotelBlockView {
    return block.data as HolidayHotelBlockView;
  }

  asActivity(block: HolidayItineraryBlockView): HolidayActivityBlockView {
    return block.data as HolidayActivityBlockView;
  }

  asMeal(block: HolidayItineraryBlockView): HolidayMealBlockView {
    return block.data as HolidayMealBlockView;
  }
}
