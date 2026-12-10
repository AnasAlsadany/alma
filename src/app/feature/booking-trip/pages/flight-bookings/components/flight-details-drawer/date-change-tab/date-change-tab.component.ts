import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Flight } from '../../../services/models/flight-search.model';
import { FlightDetails } from '../../../services/models/flight-details.model';

const DEFAULT_AIRLINE_LOGO = './assets/FakeImage/Logo_of_Saudia 1.png';

@Component({
  selector: 'app-date-change-tab',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './date-change-tab.component.html',
  styleUrl: './date-change-tab.component.css'
})
export class DateChangeTabComponent {
  flight = input<Flight | FlightDetails | null>(null);

  private readonly logoLoadFailed = signal(false);

  constructor() {
    effect(() => {
      this.flight();
      this.logoLoadFailed.set(false);
    });
  }

  readonly details = computed<FlightDetails | null>(() => {
    const current = this.flight();
    return (current as FlightDetails) ?? null;
  });

  readonly dateChange = computed(() => this.details()?.fare_rules?.rules?.change?.date_change ?? null);
  readonly flightChange = computed(() => this.details()?.fare_rules?.rules?.change?.flight_change ?? null);

  readonly airlineName = computed(() => this.flight()?.airline?.name || '');

  readonly airlineLogo = computed(() => {
    if (this.logoLoadFailed()) {
      return DEFAULT_AIRLINE_LOGO;
    }
    const url = this.flight()?.airline?.logo_url?.trim();
    return url || DEFAULT_AIRLINE_LOGO;
  });

  onAirlineLogoError(): void {
    this.logoLoadFailed.set(true);
  }

  readonly routeText = computed(() => {
    const f = this.flight();
    if (!f) {
      return '';
    }
    const from = `${f.from_airport?.city?.name || ''} (${f.from_airport?.code || f.from_airport?.iata_code || ''})`.trim();
    const to = `${f.to_airport?.city?.name || ''} (${f.to_airport?.code || f.to_airport?.iata_code || ''})`.trim();
    return `${from}  →  ${to}`;
  });
}
