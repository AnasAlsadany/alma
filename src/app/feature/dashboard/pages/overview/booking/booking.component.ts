import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CustomCardComponent } from 'shared/components/cards/custom-card/custom-card.component';
import { DashboardFacade } from '../../../facade/dashboard.facade';
import {
  mapOverviewAdoption,
  mapOverviewBookings,
  trendTypeFromDirection,
} from '../../../data/utils/dashboard.mappers';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CustomCardComponent, TranslateModule],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingComponent {
  private readonly facade = inject(DashboardFacade);

  readonly timePeriod = 'from last month';

  readonly data = computed(() => ({
    bookings: mapOverviewBookings(this.facade.overview()),
    adoption: mapOverviewAdoption(this.facade.overview()),
  }));

  readonly trendType = trendTypeFromDirection;
}
