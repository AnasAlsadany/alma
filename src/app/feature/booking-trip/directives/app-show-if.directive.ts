import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect, computed, signal } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';
import { AuthService } from '../../Auth/auth.service';
import { BookingStateService } from '../pages/flight-bookings/services/state/booking.state';
import { DelegatedAccessService } from '../../delegated-access/delegated-access.service';

/**
 * Structural directive: *appShowIf
 * Usage:
 *  - *appShowIf="{ roles: ['corporate', 'staff'] }"
 * Role is derived from AuthService (super_admin → alma, corporate_admin → corporate, employee → staff).
 * TMC with active delegated corporate access is treated as corporate (hides Personal booking type).
 * Optional bookingType[] is checked against BookingStateService when provided.
 */
export interface AppShowIfConfig {
  roles?: string[];
  trips?: string[];
  bookingType?: string[];
}

function mapAuthRoleToBookingRole(authRole: string | undefined): 'alma' | 'corporate' | 'staff' {
  if (!authRole) return 'alma';
  const roleMap: Record<string, 'alma' | 'corporate' | 'staff'> = {
    'super_admin': 'alma',
    'corporate_admin': 'corporate',
    'employee': 'staff',
  };
  return roleMap[authRole.toLowerCase()] ?? 'alma';
}

@Directive({
  standalone: true,
  selector: '[appShowIf]'
})
export class AppShowIfDirective {
  private vcr = inject(ViewContainerRef);
  private tpl = inject(TemplateRef);
  private auth = inject(AuthService);
  private router = inject(Router);
  private bookingState = inject(BookingStateService, { optional: true });
  private delegated = inject(DelegatedAccessService);

  private _config = signal<AppShowIfConfig | undefined>(undefined);

  private embedded = false;

  private readonly _navUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.router.url)
    ),
    { initialValue: this.router.url }
  );

  private readonly _role = computed(() => {
    this._navUrl();
    const role = mapAuthRoleToBookingRole(this.auth.getCurrentUser()?.role);
    // TMC acting inside a company uses corporate UX (same as header isCorporate).
    if (role === 'staff' && this.delegated.managesCorporate()) {
      return 'corporate';
    }
    return role;
  });

  @Input()
  set appShowIf(cfg: AppShowIfConfig | undefined) {
    this._config.set(cfg);
  }

  constructor() {
    const visible = computed(() => {
      const cfg = this._config();
      if (!cfg) return true;

      const role = this._role();
      if (cfg.roles?.length) {
        if (!cfg.roles.includes(role)) return false;
      }

      if (cfg.trips?.length) {
        // Trip type is not available here; keep visible to avoid incorrect hiding (no current templates use trips).
      }

      if (cfg.bookingType?.length && this.bookingState) {
        const normalizedBooking = String(this.bookingState.bookingType()).toLowerCase();
        const allowedBooking = cfg.bookingType.map((s) => String(s).toLowerCase());
        if (!allowedBooking.includes(normalizedBooking)) return false;
      }

      return true;
    });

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
