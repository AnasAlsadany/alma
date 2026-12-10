import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../feature/Auth/auth.service';

/**
 * Utility service to generate dynamic routes based on account type (alma, corporate, staff)
 * Gets role from AuthService (backend) and builds appropriate route paths
 */
@Injectable({ providedIn: 'root' })
export class RoutingUtil {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  /**
   * Get account type prefix from current URL context first, then fall back to user role
   * Returns 'corporate', 'alma', 'staff', or '' based on current route context
   *
   * Priority:
   * 1. Current URL context (if already in alma/corporate/staff route)
   * 2. User role from AuthService (if not in a specific context)
   *
   * Role mapping:
   * - super_admin -> alma
   * - corporate_admin -> corporate
   * - employee -> staff
   * - default -> alma
   */
  getAccountPrefix(): string {
    // First, check current URL context to maintain consistency
    const currentUrl = this.router.url;

    // Extract prefix from current URL if we're already in a context
    if (currentUrl.startsWith('/alma/')) {
      return 'alma';
    } else if (currentUrl.startsWith('/corporate/')) {
      return 'corporate';
    } else if (currentUrl.startsWith('/staff/')) {
      return 'staff';
    }

    // If not in a specific context, use role from backend
    const user = this.authService.getCurrentUser();
    const authRole = user?.role;

    if (!authRole) {
      return 'alma'; // Default to alma if no role
    }

    const roleMap: Record<string, string> = {
      'super_admin': 'alma',
      'corporate_admin': 'corporate',
      'employee': 'staff'
    };

    return roleMap[authRole.toLowerCase()] || 'alma';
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
    // Ensure absolute navigation by providing relativeTo: null
    const navigationExtras = {
      ...extras,
      relativeTo: null
    };
    return this.router.navigate(routeArray, navigationExtras);
  }
}

