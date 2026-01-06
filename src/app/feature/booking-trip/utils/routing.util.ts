import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Utility service to generate dynamic routes based on account type (alma, corporate, staff)
 * Extracts account prefix from current URL and builds appropriate route paths
 */
@Injectable({ providedIn: 'root' })
export class RoutingUtil {
  private readonly router = inject(Router);

  /**
   * Get account type prefix from current URL
   * Returns 'corporate', 'alma', 'staff', or '' based on current route
   */
  getAccountPrefix(): string {
    const url = this.router.url;

    if (url.includes('/corporate')) {
      return 'corporate';
    } else if (url.includes('/staff')) {
      return 'staff';
    } else if (url.includes('/alma')) {
      return 'alma';
    }

    return '';
  }

  /**
   * Build route path with account prefix
   * @param routePath - The route path relative to booking-trip (e.g., 'flights/list', 'hotels/details/:id')
   * @returns Full route path with account prefix (e.g., '/corporate/booking-trip/flights/list')
   */
  buildRoute(routePath: string): string {
    const prefix = this.getAccountPrefix();
    if (!prefix) {
      return `/booking-trip/${routePath}`;
    }
    return `/${prefix}/booking-trip/${routePath}`;
  }

  /**
   * Build route array for router.navigate()
   * @param routePath - The route path relative to booking-trip (e.g., 'flights/list', 'hotels/details/:id')
   * @returns Route array (e.g., ['corporate', 'booking-trip', 'flights', 'list'])
   */
  buildRouteArray(routePath: string): string[] {
    const prefix = this.getAccountPrefix();
    const segments = routePath.split('/').filter(s => s.length > 0);

    if (!prefix) {
      return ['booking-trip', ...segments];
    }

    return [prefix, 'booking-trip', ...segments];
  }

  /**
   * Navigate to a route with account prefix
   * @param routePath - The route path relative to booking-trip
   * @param extras - Optional navigation extras (queryParams, etc.)
   */
  navigate(routePath: string, extras?: any): Promise<boolean> {
    const routeArray = this.buildRouteArray(routePath);
    return this.router.navigate(routeArray, extras);
  }
}

