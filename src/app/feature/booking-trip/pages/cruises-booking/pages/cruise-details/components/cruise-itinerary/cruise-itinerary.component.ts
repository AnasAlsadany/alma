import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CruiseItineraryScheduleDay } from '../../../../services/models/cruise-itinerary.models';

export const CRUISE_OVERVIEW_TAB_KEY = 'overview';

@Component({
  selector: 'app-cruise-itinerary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cruise-itinerary.component.html',
  styleUrl: './cruise-itinerary.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseItineraryComponent {
  readonly days = input<CruiseItineraryScheduleDay[]>([]);
  readonly itinerary = input<CruiseItineraryScheduleDay[]>([]);

  readonly selectedKey = input<string | null>(CRUISE_OVERVIEW_TAB_KEY);
  readonly overviewLabel = input('Cruise Overview');
  readonly overviewTabKey = input(CRUISE_OVERVIEW_TAB_KEY);

  readonly daySelect = output<string>();

  displayDays(): CruiseItineraryScheduleDay[] {
    const fromDays = this.days();
    return fromDays.length ? fromDays : this.itinerary();
  }

  onOverviewClick(): void {
    this.daySelect.emit(this.overviewTabKey());
  }

  onDayClick(day: CruiseItineraryScheduleDay): void {
    if (!day.key) return;
    this.daySelect.emit(day.key);
  }

  isOverviewSelected(): boolean {
    const selected = this.selectedKey();
    return !selected || selected === this.overviewTabKey();
  }

  isDaySelected(day: CruiseItineraryScheduleDay): boolean {
    const selected = this.selectedKey();
    return !!selected && selected === day.key;
  }
}
