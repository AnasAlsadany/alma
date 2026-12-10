import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CustomCardComponent } from 'shared/components/cards/custom-card/custom-card.component';
import { DashboardFacade } from '../../../facade/dashboard.facade';
import {
  mapOverviewMetrics,
  trendTypeFromDirection,
} from '../../../data/utils/dashboard.mappers';

@Component({
  selector: 'app-matrics',
  standalone: true,
  imports: [CustomCardComponent, TranslateModule],
  templateUrl: './matrics.component.html',
  styleUrl: './matrics.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatricsComponent {
  private readonly facade = inject(DashboardFacade);

  readonly timePeriod = 'from last month';

  readonly data = computed(() => ({
    metrics: mapOverviewMetrics(this.facade.overview()),
  }));

  readonly trendType = trendTypeFromDirection;
}
