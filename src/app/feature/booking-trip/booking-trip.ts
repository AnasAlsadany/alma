import { Classification } from './../classification/classification.interface';
import { MainLayoutComponent } from './../../layouts/main-layout/main-layout.component';
import { Component, computed, inject, signal, Directive } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HomeSearchComponent } from './components/home-search/home-search.component';
import { BookingHomeComponent } from './components/booking-home/booking-home.component';

/**
 * BookingTripComponent shell - wraps booking flow with:
 * - Static UI (BookingHomeComponent)
 * - Tabs + Booking For (HomeSearchComponent) - Only on main routes
 * - RouterOutlet for search tabs (Flights, Hotels, Cabs, etc.)
 * NOTE: BookingContext is provided at route level (booking-trip.route.ts),
 * NOT here, to ensure a single instance per booking navigation.
 */
@Component({
  selector: 'app-booking-trip',
  imports: [ RouterOutlet, HomeSearchComponent, BookingHomeComponent, ReactiveFormsModule],
  template: `
    <form [formGroup]="filterForm">
      <!-- Tabs + Booking For - Only visible on main routes (not in /flights/list or /flights/trip-details) -->
      @if (showHomeSearch()) {
        <app-home-search></app-home-search>
      }

      <!-- Search Area - Changes based on selected tab (middle) -->

      <main class="mb-4">
      <router-outlet></router-outlet>
</main>
      <!-- Static UI - Only visible on main routes (not in /flights/list or /flights/trip-details) -->
      @if (showHomeSearch()) {

        <app-booking-home></app-booking-home>
      }
    </form>
  `,
  styles: [``],
})
export class BookingTripComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  filterForm = this.fb.group({});

  private readonly currentPath = signal(
    this.router.url.split('?')[0]
  );

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => {
        this.currentPath.set(e.urlAfterRedirects.split('?')[0]);
      });
  }

  // Show home-search only on main routes, not in /flights/list or /flights/trip-details
  showHomeSearch = computed(() => {
    const path = this.currentPath();
    // Hide on nested routes like /flights/list, /flights/trip-details, /hotels/..., /cabs/...
    const hideOnPaths = ['/flights/', '/hotels/', '/cabs/',"/trains/"];
    return !hideOnPaths.some(hidePath => path.includes(hidePath));
  });
}
