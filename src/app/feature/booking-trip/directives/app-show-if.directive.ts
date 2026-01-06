import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect, computed, signal } from '@angular/core';
import { BookingContext } from '../context/booking-context.service';

/**
 * Structural directive: *appShowIf
 * Usage (examples below):
 *  - *appShowIf="{ roles: ['corporate'], trips: ['round-trip'], bookingType: ['business'] }"
 * The directive reads role/tripType/bookingType signals from BookingContext and
 * shows/hides the host template reactively using signals + effect().
 */
export interface AppShowIfConfig {
  roles?: string[];
  trips?: string[];
  bookingType?: string[];
}

@Directive({
  standalone: true,
  selector: '[appShowIf]'
})
export class AppShowIfDirective {
  private vcr = inject(ViewContainerRef);
  private tpl = inject(TemplateRef);
  private ctx = inject(BookingContext);

  // local config signal so changes are reactive
  private _config = signal<AppShowIfConfig | undefined>(undefined);

  private embedded = false;

  @Input()
  set appShowIf(cfg: AppShowIfConfig | undefined) {
    this._config.set(cfg);
  }

  constructor() {
    // computed visible signal that reacts to BookingContext signals and local config
    const visible = computed(() => {
      const cfg = this._config();
      if (!cfg) return true; // default: show

      const role = this.ctx.role();
      const trip = this.ctx.tripType();
      const booking = this.ctx.bookingType();

      if (cfg.roles && cfg.roles.length) {
        if (!cfg.roles.includes(role)) return false;
      }

      // Normalize trip comparisons: accept both short (oneway, round, multi)
      // and canonical (one-way, round-trip, multi-city) forms
      if (cfg.trips && cfg.trips.length) {
        const normalize = (s: string) => String(s).toLowerCase().replace(/[_ ]+/g, '-');
        const normalizedTrip = normalize(trip);
        const allowedTrips = cfg.trips.map(normalize);
        if (!allowedTrips.includes(normalizedTrip)) return false;
      }

      // Case-insensitive bookingType comparison
      if (cfg.bookingType && cfg.bookingType.length) {
        const normalizedBooking = String(booking).toLowerCase();
        const allowedBooking = cfg.bookingType.map((s) => String(s).toLowerCase());
        if (!allowedBooking.includes(normalizedBooking)) return false;
      }

      return true;
    });

    // effect to show/hide the template reactively
    effect(() => {
      const v = visible();
      if (v && !this.embedded) {
        this.vcr.createEmbeddedView(this.tpl);
        this.embedded = true;
      } else if (!v && this.embedded) {
        this.vcr.clear();
        this.embedded = false;
      }
    });
  }
}
