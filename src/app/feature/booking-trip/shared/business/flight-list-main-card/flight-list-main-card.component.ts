import { Component, input, output, computed } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Flight } from '../../../pages/flight-bookings/services/models/flight-search.model';
import { resolveIsInPolicy } from '../../../utils/travel-policy.util';

/**
 * Pure UI Component - Flight List Main Card
 * Uses Flight API interface directly - NO mapping
 */
@Component({
  selector: 'flight-main-card',
  standalone: true,
  imports: [TranslateModule, DecimalPipe,DatePipe],
  templateUrl: './flight-list-main-card.component.html',
  styleUrls: ['./flight-list-main-card.component.css']
})
export class FlightListMainCardComponent {
  // Input signals - Flight API interface directly
  readonly flight = input.required<Flight>();
  readonly expanded = input<boolean>(false);
  readonly featured = input<boolean>(false);
  readonly compact = input<boolean>(false);

  // Computed for display - using built-in pipes in template
  readonly formattedDuration = computed(() => {
    const minutes = this.flight().duration_minutes;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  });

  readonly showInPolicy = computed(() => {
    const flight = this.flight();
    return resolveIsInPolicy(flight) ?? flight.in_policy ?? false;
  });

  // Output signals - All actions emit to parent
  readonly expandChange = output<boolean>();
  readonly detailsClick = output<void>();
  readonly shareClick = output<void>();
  readonly navigateClick = output<number>();

  // Pure UI event handlers
  onToggle(): void {
    this.expandChange.emit(!this.expanded());
  }

  onDetailsClick(): void {
    this.detailsClick.emit();
  }

  onShareClick(): void {
    this.shareClick.emit();
  }

  onNavigateClick(): void {
    this.navigateClick.emit(this.flight().id);
  }
}
