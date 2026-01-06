import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';
import { FormControl, FormGroup } from '@angular/forms';
import { AuthService } from '../../../feature/Auth/auth.service';

/**
 * BookingContext - Enhanced with Auth Service Role Support
 *
 * Features:
 * - NOT providedIn root (provided at route level for isolation)
 * - Manages booking FormGroup (tripType, bookingType)
 * - Exposes readonly signals for reactive state
 * - Gets role from AuthService (super_admin -> alma, corporate_admin -> corporate, employee -> staff)
 * - Normalizes different input formats to canonical values
 * - Supports query params for search state persistence
 *
 * Usage:
 * 1. Inject in components: inject(BookingContext)
 * 2. Read signals: bookingCtx.tripType(), bookingCtx.role()
 * 3. Update: bookingCtx.setTripType('round-trip')
 */
@Injectable()
export class BookingContext {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  // --- Form (single source of truth for UI controls in this feature) ---
  readonly form = new FormGroup({
    tripType: new FormControl<'one-way' | 'round-trip' | 'multi-city'>('one-way'),
    bookingType: new FormControl<'business' | 'guest' | 'direct' | 'personal' | 'lat'>('business')
  });


  // Router-derived navigation signal to trigger role updates
  private readonly _navUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.router.url)
    ),
    { initialValue: this.router.url }
  );

  // Private writable role signal - initialized from AuthService
  private readonly _role = signal<string>(this.getRoleFromAuth());

  // Update role when navigation occurs (user might have changed)
  // Also check on initialization and when auth state might change
  private _roleSync = effect(() => {
    // Trigger on navigation to check for user changes
    const url = this._navUrl();
    const user = this.authService.getCurrentUser();
    const role = this.mapAuthRoleToBookingRole(user?.role);
    this._role.set(role);
  });

  // Expose readonly/computed signals as the public API
  readonly role = computed(() => this._role());

  // Convert form value streams to signals using toSignal so templates and other
  // consumers use signals instead of subscribing to valueChanges manually.
  private readonly _tripTypeSignal = toSignal(this.form.get('tripType')!.valueChanges, {
    initialValue: this.form.get('tripType')!.value as any
  });

  private readonly _bookingTypeSignal = toSignal(this.form.get('bookingType')!.valueChanges, {
    initialValue: this.form.get('bookingType')!.value as any
  });

  readonly tripType = computed(() => {
    const raw = String(this._tripTypeSignal()).toLowerCase();
    // Accept multiple input formats (legacy and new) and normalize to
    // the canonical values used across the booking feature.
    if (raw === 'oneway' || raw === 'one-way' || raw === 'one_way') return 'one-way' as const;
    if (raw === 'round' || raw === 'round-trip' || raw === 'round_trip') return 'round-trip' as const;
    if (raw === 'multi' || raw === 'multi-city' || raw === 'multi_city') return 'multi-city' as const;
    // Fallback: if already a canonical value or unknown, return as-is when possible.
    if (raw === 'one-way' || raw === 'round-trip' || raw === 'multi-city') return raw as 'one-way' | 'round-trip' | 'multi-city';
    return 'one-way' as const;
  });
  readonly bookingType = computed(() => this._bookingTypeSignal() as 'business' | 'guest' | 'direct' | 'personal' | 'lat');

  // Convenience computed booleans
  readonly isCorporate = computed(() => this.role() === 'corporate');
  readonly isRoundTrip = computed(() => this.tripType() === 'round-trip');



  // --- Mutation methods (no public .set() on signals) ---
  /**
   * Sets trip type with automatic normalization
   * Accepts: 'one-way', 'oneway', 'One Way', 'round-trip', 'Round Trip', etc.
   * Normalizes to: 'one-way' | 'round-trip' | 'multi-city'
   */
  setTripType(value: string) {
    const raw = String(value).toLowerCase().replace(/\s+/g, '-');
    let normalized: 'one-way' | 'round-trip' | 'multi-city' = 'one-way';
    if (raw.includes('oneway') || raw.includes('one-way') || raw.includes('one_way')) {
      normalized = 'one-way';
    } else if (raw.includes('round') || raw.includes('roundtrip')) {
      normalized = 'round-trip';
    } else if (raw.includes('multi')) {
      normalized = 'multi-city';
    }
    this.form.get('tripType')!.setValue(normalized, { emitEvent: true });
  }

  /**
   * Preferred setter for the form control now named `bookingType`.
   */
  setBookingType(value: 'business' | 'guest' | 'direct' | 'personal' | 'lat') {
    this.form.get('bookingType')!.setValue(value, { emitEvent: true });
  }

  /**
   * Backwards-compatible alias. Some older code may still call `setBookingFor`.
   * Keep this to avoid runtime breaks while code is migrated.
   */
  setBookingFor(value: 'business' | 'guest' | 'direct' | 'personal' | 'lat') {
    this.setBookingType(value);
  }

  /**
   * Get role from AuthService and map to booking context role
   */
  private getRoleFromAuth(): string {
    const user = this.authService.getCurrentUser();
    return this.mapAuthRoleToBookingRole(user?.role);
  }

  /**
   * Map AuthService role to BookingContext role
   * super_admin -> alma
   * corporate_admin -> corporate
   * employee -> staff
   * default -> alma
   */
  private mapAuthRoleToBookingRole(authRole: string | undefined): string {
    if (!authRole) return 'alma';

    const roleMap: Record<string, string> = {
      'super_admin': 'alma',
      'corporate_admin': 'corporate',
      'employee': 'staff'
    };

    return roleMap[authRole.toLowerCase()] || 'alma';
  }
}
