import { Component, inject, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router,  RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-book-trip-btn',
  imports: [TranslateModule, RouterModule],
  templateUrl: './book-trip-btn.component.html',
  styleUrl: './book-trip-btn.component.css',
  standalone: true,
})
export class BookTripBtnComponent {
  private readonly router = inject(Router);

  // Get current URL and extract account type
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      map(() => this.router.url)
    ),
    { initialValue: this.router.url }
  );

  // Compute booking route based on current path
  readonly bookingRoute = computed(() => {
    const url = this.currentUrl() || '';

    if (url.includes('/corporate')) {
      return '/corporate/booking-trip';
    } else if (url.includes('/staff')) {
      return '/staff/booking-trip';
    } else if (url.includes('/alma')) {
      return '/alma/booking-trip';
    }

    // Default fallback
    return '/booking-trip';
  });
}
