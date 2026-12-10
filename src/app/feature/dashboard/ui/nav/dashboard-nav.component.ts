import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DASHBOARD_SERVICE_ICONS } from '../../data/constants/dashboard.constants';
import { DashboardFacade } from '../../facade/dashboard.facade';

@Component({
  selector: 'app-dashboard-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslateModule],
  templateUrl: './dashboard-nav.component.html',
  styleUrl: './dashboard-nav.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardNavComponent {
  private readonly facade = inject(DashboardFacade);

  readonly serviceTabs = computed(() =>
    this.facade.serviceTypes().map((service) => {
      const route = service.endpoint_slug || service.key;
      const icon =
        DASHBOARD_SERVICE_ICONS[service.key] ||
        DASHBOARD_SERVICE_ICONS[route] ||
        DASHBOARD_SERVICE_ICONS[service.endpoint_slug] ||
        '/assets/icons/ic_flights.svg';

      return {
        ...service,
        icon,
        route,
      };
    }),
  );
}
