import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { OverviewStat, isOverviewStat } from '../../models/hotel-details-view.models';
import { HOTEL_DETAILS_TRANSLATION_KEYS, ARIA_LABELS } from '../../constants/hotel-details.constants';

@Component({
  selector: 'app-hotel-overview-section',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-overview-section.component.html',
  styleUrl: './hotel-overview-section.component.css'
})
export class HotelOverviewSectionComponent {
  description = input.required<string>();
  stats = input.required<ReadonlyArray<OverviewStat>>();

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly validatedStats = computed<ReadonlyArray<OverviewStat>>(() => {
    const statsData = this.stats();
    return statsData.filter(isOverviewStat);
  });

  readonly hasDescription = computed<boolean>(() => {
    return this.description()?.length > 0;
  });

  readonly hasStats = computed<boolean>(() => {
    return this.validatedStats().length > 0;
  });

  trackByStat(index: number, stat: OverviewStat): string {
    return `${stat.label}-${index}`;
  }

  getIconClass(stat: OverviewStat): string {
    if (stat.isImage) {
      return 'stat-icon-img';
    }
    return stat.icon;
  }

  isRatingStat(stat: OverviewStat): boolean {
    return stat.isRating === true;
  }

  isImageIcon(stat: OverviewStat): boolean {
    return stat.isImage === true;
  }
}
