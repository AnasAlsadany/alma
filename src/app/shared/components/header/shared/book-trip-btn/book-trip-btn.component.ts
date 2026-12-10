import { Component, inject, computed } from '@angular/core';
import { DelegatedAccessService } from '../../../../../feature/delegated-access/delegated-access.service';
import { TranslateModule } from '@ngx-translate/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { DEFAULT_TAB_ROUTE } from '../../../../../feature/booking-trip/components/home-search/constants/home-search.constants';
import {
  clearRememberedHomeSearchTab,
  isBookingTripUrl,
  rememberHomeSearchTabFromUrl,
  resolveHomeTabFromUrl,
} from '../../../../../feature/booking-trip/utils/home-search-tab-memory.util';

@Component({
  selector: 'app-book-trip-btn',
  imports: [TranslateModule, RouterModule],
  templateUrl: './book-trip-btn.component.html',
  styleUrl: './book-trip-btn.component.css',
  standalone: true,
})
export class BookTripBtnComponent {
  private readonly router = inject(Router);
  readonly delegated = inject(DelegatedAccessService);

  private lastUrl = this.router.url;

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => {
        const nextUrl = event.urlAfterRedirects;
        const wasInside = isBookingTripUrl(this.lastUrl);
        const isInside = isBookingTripUrl(nextUrl);

        if (wasInside && !isInside) {
          clearRememberedHomeSearchTab();
        } else if (isInside) {
          rememberHomeSearchTabFromUrl(nextUrl);
        }

        this.lastUrl = nextUrl;
        return nextUrl;
      }),
    ),
    { initialValue: this.router.url },
  );

  readonly bookingRoute = computed(() => {
    const url = this.currentUrl() || this.router.url || '';
    const tab = isBookingTripUrl(url)
      ? (resolveHomeTabFromUrl(url) ?? DEFAULT_TAB_ROUTE)
      : DEFAULT_TAB_ROUTE;

    if (url.startsWith('/alma/') || url.includes('/alma/')) {
      return `/alma/booking-trip/${tab}`;
    }
    if (url.startsWith('/corporate/') || url.includes('/corporate')) {
      return `/corporate/booking-trip/${tab}`;
    }
    if (url.startsWith('/staff/') || url.includes('/staff')) {
      return `/staff/booking-trip/${tab}`;
    }

    return `/booking-trip/${tab}`;
  });
}
