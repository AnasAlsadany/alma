import { Component, input, output, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { RoutingUtil } from '../../../utils/routing.util';
import { getRememberedHomeSearchTab } from '../../../utils/home-search-tab-memory.util';

// ============================================================================
// Constants
// ============================================================================

const DEFAULT_ICON = './assets/icons/rihgt.svg';

// ============================================================================
// Component
// ============================================================================

@Component({
  selector: 'app-booking-success-modal',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './booking-success-modal.component.html',
  styleUrls: ['./booking-success-modal.component.css'],
})
export class BookingSuccessModalComponent {
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);

  // ============================================================================
  // Input Signals
  // ============================================================================

  /** Controls modal visibility */
  readonly open = input<boolean>(false);

  /** Translation key for modal title */
  readonly title = input<string>('FLIGHT_BOOKING.BOOKING_COMPLETED');

  /** Path to the icon displayed in the modal */
  readonly icon = input<string>(DEFAULT_ICON);

  /** Translation key for modal subtitle */
  readonly subtitle = input<string>('FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED');

  /** Translation key for modal description */
  readonly description = input<string>('FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC');

  /** Optional translation key for the primary button. Defaults to the plain OK label. */
  readonly okText = input<string>('OK');

  /** Optional route path for OK button. Falls back to the last home-search tab. */
  readonly redirectOnOk = input<string | null>(null);

  /**
   * Optional external URL opened in a new tab when user clicks OK.
   * Takes precedence over `redirectOnOk`.
   * Used for Amazon Pay redirect after Personal bookings.
   */
  readonly okExternalUrl = input<string | null>(null);

  // ============================================================================
  // Output Signals
  // ============================================================================

  /** Emits when the modal is closed */
  readonly close = output<void>();

  // ============================================================================
  // Public Methods
  // ============================================================================

  onClose(): void {
    this.close.emit();
  }

  onOk(): void {
    const externalUrl = this.okExternalUrl();
    if (externalUrl) {
      window.open(externalUrl, '_blank', 'noopener,noreferrer');
      this.close.emit();
      return;
    }
    const redirect = this.redirectOnOk();
    if (redirect) {
      void this.router.navigateByUrl(redirect);
    } else {
      void this.routingUtil.navigate(getRememberedHomeSearchTab());
    }
    this.close.emit();
  }
}
