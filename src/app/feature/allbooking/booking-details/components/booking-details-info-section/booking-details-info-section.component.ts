import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { GroundServiceDetailsCardComponent } from '../../../../../shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { LineDetailsCardComponent } from '../../../../../shared/components/cards/line-details-card/line-details-card.component';
import type { GroundDetailItem } from '../../../utils/allbooking-shared';
import type { PrimaryTraveller } from '../../../../../shared/components/cards/ground-service-details-card/ground-service-details-card.model';

@Component({
  selector: 'app-booking-details-info-section',
  standalone: true,
  imports: [
    TranslateModule,
    GroundServiceDetailsCardComponent,
    LineDetailsCardComponent,
  ],
  templateUrl: './booking-details-info-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingDetailsInfoSectionComponent {
  readonly isFlightDraft = input.required<boolean>();
  readonly draftTravelerName = input.required<string>();
  readonly seatsAndMealLine = input.required<string>();
  readonly primaryTraveller = input<PrimaryTraveller | undefined>();
  readonly additionalTravellerItems = input.required<GroundDetailItem[]>();
  readonly bookingDetailItems = input.required<GroundDetailItem[]>();
  readonly companyBillingItems = input.required<GroundDetailItem[]>();
  readonly additionalInfoItems = input.required<GroundDetailItem[]>();
}
