import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HomeSearchComponent } from './components/home-search/home-search.component';
import { BookingHomeComponent } from './components/booking-home/booking-home.component';
import { rememberHomeSearchTabFromUrl } from './utils/home-search-tab-memory.util';

/**
 * BookingTripComponent shell - wraps booking flow with:
 * - Static UI (BookingHomeComponent)
 * - Tabs + Booking For (HomeSearchComponent) - Only on main routes
 * - RouterOutlet for search tabs (Flights, Hotels, Cabs, etc.)
 * Home search booking type is synced via BookingStateService; role-based UI uses AuthService (*appShowIf).
 */
@Component({
  selector: 'app-booking-trip',
  imports: [RouterOutlet, HomeSearchComponent, BookingHomeComponent, ReactiveFormsModule],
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

  private readonly currentPath = signal(this.router.url.split('?')[0]);

  constructor() {
    rememberHomeSearchTabFromUrl(this.router.url);
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => {
        this.currentPath.set(e.urlAfterRedirects.split('?')[0]);
        rememberHomeSearchTabFromUrl(e.urlAfterRedirects);
      });
  }

  // Show home-search only on main routes, not in /flights/list or /flights/trip-details
  showHomeSearch = computed(() => {
    const path = this.currentPath();
    const hideOnPaths = [
      '/flights/',
      '/hotels/',
      '/cabs/',
      '/trains/',
      '/holidays/',
      '/cruises/',
      '/esim/',
      '/visas/',
      '/excursions/',
      '/insurances/',
    ];
    return !hideOnPaths.some((hidePath) => path.includes(hidePath));
  });
}
