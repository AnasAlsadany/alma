import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CustomCardComponent } from 'shared/components/cards/custom-card/custom-card.component';
import { mapOverviewSupport } from '../../../../data/utils/dashboard.mappers';
import { DashboardFacade } from '../../../../facade/dashboard.facade';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CustomCardComponent, TranslateModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  private readonly facade = inject(DashboardFacade);

  readonly data = computed(() => ({
    support: mapOverviewSupport(this.facade.overview()),
  }));
}
