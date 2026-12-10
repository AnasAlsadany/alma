import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { BookingFacade } from '../../../services/state/booking.facade';
import { FlightDetailsFacade } from '../../../services/state/flight-details.facade';
import { Flight } from '../../../services/models/flight-search.model';
import { FlightDetails } from '../../../services/models/flight-details.model';
import { RoutingUtil } from '../../../../../utils/routing.util';

@Component({
  selector: 'app-upgrade-tab',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './upgrade-tab.component.html',
  styleUrl: './upgrade-tab.component.css'
})
export class UpgradeTabComponent {
  private readonly bookingFacade = inject(BookingFacade);
  private readonly flightDetailsFacade = inject(FlightDetailsFacade);
  private readonly routingUtil = inject(RoutingUtil);

  flight = input<Flight | FlightDetails | null>(null);
  afterSelect = output<void>();

  readonly details = computed<FlightDetails | null>(() => {
    const selected = this.flightDetailsFacade.selectedFlightDetails();
    if (selected) {
      return selected;
    }
    const flight = this.flight();
    if (!flight?.id) {
      return null;
    }
    return this.flightDetailsFacade.getFlightDetails(flight.id);
  });

  readonly primaryUpgrade = computed(() => this.details()?.upgrade_options?.[0] ?? null);
  readonly currency = computed(() => this.details()?.currency ?? this.flight()?.currency ?? 'SAR');

  readonly selectedFlightId = computed(() => this.details()?.id ?? this.flight()?.id ?? null);

  readonly hasExtraBaggage = computed(() => {
    const details = this.details();
    if (!details?.upgrade_options?.length) {
      return false;
    }
    const firstUpgrade = details.upgrade_options[0];
    const hasCheckedBaggage = Boolean(
      firstUpgrade.baggage_allowance.checked_bag_1pc?.enabled || firstUpgrade.baggage_allowance.checked_bag_2pc?.enabled
    );
    return hasCheckedBaggage;
  });

  readonly hasLoungeAccess = computed(() => {
    const label = this.primaryUpgrade()?.description?.toLowerCase() ?? '';
    return label.includes('lounge');
  });

  readonly cabinBaggageText = computed(() => {
    const bag = this.primaryUpgrade()?.baggage_allowance?.carry_on;
    if (!bag) {
      return '';
    }
    return `${bag.bags} x Cabin (${bag.weight_kg} kg)`;
  });

  readonly checkedBaggageText = computed(() => {
    const allowance = this.primaryUpgrade()?.baggage_allowance;
    if (!allowance) {
      return '';
    }
    if (allowance.checked_bag_2pc?.enabled) {
      return `2 x Checked (${allowance.checked_bag_2pc.weight_kg} kg)`;
    }
    if (allowance.checked_bag_1pc?.enabled) {
      return `1 x Checked (${allowance.checked_bag_1pc.weight_kg} kg)`;
    }
    return '';
  });

  readonly loungeAccessText = computed(() => {
    const description = this.primaryUpgrade()?.description?.trim() ?? '';
    return description;
  });

  readonly seatText = computed(() => {
    const seat = this.primaryUpgrade()?.seat;
    if (!seat) {
      return '';
    }
    return seat.details?.trim() || seat.type?.trim() || '';
  });

  onSelectUpgrade(): void {
    const upgrade = this.primaryUpgrade();
    const flightId = this.selectedFlightId();
    if (!upgrade?.id || !flightId) {
      return;
    }
    this.bookingFacade.setUpgradesForFlightId(flightId, [upgrade.id]);
    this.flightDetailsFacade.selectFlight(flightId);
    void this.routingUtil.navigate(`flights/trip-details/${flightId}/confirmation`);
    this.afterSelect.emit();
  }
}
