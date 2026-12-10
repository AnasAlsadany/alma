import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CruiseItineraryScheduleDay } from '../../../../services/models/cruise-itinerary.models';

@Component({
  selector: 'app-cruise-overview-day-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cruise-overview-day-detail.component.html',
  styleUrl: './cruise-overview-day-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseOverviewDayDetailComponent {
  readonly day = input<CruiseItineraryScheduleDay | null>(null);

  readonly detail = computed(() => this.day()?.detail);
}
