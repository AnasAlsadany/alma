import { Component, input, computed, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { SimilarHotelCardComponent } from '../similar-hotel-card/similar-hotel-card.component';
import { SimilarProperty, isSimilarProperty } from '../../models/hotel-details-view.models';
import { 
  HOTEL_DETAILS_TRANSLATION_KEYS, 
  ARIA_LABELS,
  UI_CONFIG,
} from '../../constants/hotel-details.constants';

@Component({
  selector: 'app-hotel-similar-properties',
  standalone: true,
  imports: [CommonModule, SimilarHotelCardComponent, TranslateModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './hotel-similar-properties.component.html',
  styleUrl: './hotel-similar-properties.component.css'
})
export class HotelSimilarPropertiesComponent {
  properties = input.required<ReadonlyArray<SimilarProperty>>();

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;
  readonly swiperConfig = UI_CONFIG.SWIPER;
  readonly swiperBreakpoints = JSON.stringify(UI_CONFIG.SWIPER.BREAKPOINTS);

  readonly validatedProperties = computed<ReadonlyArray<SimilarProperty>>(() => {
    const props = this.properties();
    return props.filter(isSimilarProperty);
  });

  readonly hasProperties = computed<boolean>(() => {
    return this.validatedProperties().length > 0;
  });

  /**
   * Swiper loop mode needs more slides than `slidesPerView`
   * (otherwise Swiper logs a loop warning and disables it anyway),
   * so loop is only enabled when there are enough properties.
   */
  readonly loopEnabled = computed<boolean>(() => {
    return this.validatedProperties().length > this.swiperConfig.SLIDES_PER_VIEW;
  });

  trackByProperty(index: number, property: SimilarProperty): number {
    return property.id;
  }
}
