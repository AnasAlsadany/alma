import { Router } from '@angular/router';

export function navigateToHotelBooking(router: Router): void {
  const prefix = router.url.split('?')[0].split('/').filter(Boolean)[0];
  const base = prefix === 'corporate' || prefix === 'staff' ? prefix : 'alma';
  void router.navigate(['/', base, 'booking-trip', 'hotel']);
}
