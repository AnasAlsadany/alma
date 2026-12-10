import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { PersonalTipDetailsCardComponent } from '../../../../booking-trip/pages/flight-bookings/pages/step-trip-details/personal-tip-details-card/personal-tip-details-card.component';
import { ServiceBookingCardComponent } from '../../../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { HotelGroundServiceCardComponent } from '../../../../bookings/ground-service/hotel-ground-service-feature/hotel-ground-details/components/hotel-ground-service-card/hotel-ground-service-card.component';
import { CabCompleateCardComponent } from '../../../../booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import type { CabCardData } from '../../../../booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import {
  BookingSummaryCardComponent,
  type BookingCardData,
} from '../../../../booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { TrainGroundServiceCardComponent } from '../../../../bookings/ground-service/train-ground-service-feature/train-ground-details/components/train-ground-service-card/train-ground-service-card.component';
import { CruiseGroundServiceCardComponent } from '../../../../bookings/ground-service/cruise-ground-service-feature/cruise-ground-details/components/cruise-ground-service-card/cruise-ground-service-card.component';
import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';
import type {
  BookingDetailsCruiseView,
  BookingDetailsHotelView,
  BookingDetailsTrainView,
} from '../../../models/booking-details.models';
import type { BookingDetailsViewModel } from '../../../models/booking-details.view-model';
import { resolveFlightSegmentTitle } from '../../../utils/booking-details';
import { SUMMARY_CARD_TITLE_KEYS } from '../../../constants/booking-details.constants';

@Component({
  selector: 'app-booking-details-summary-section',
  standalone: true,
  imports: [
    TranslateModule,
    PersonalTipDetailsCardComponent,
    HotelGroundServiceCardComponent,
    CabCompleateCardComponent,
    TrainGroundServiceCardComponent,
    CruiseGroundServiceCardComponent,
    BookingSummaryCardComponent,
    ServiceBookingCardComponent,
  ],
  templateUrl: './booking-details-summary-section.component.html',
  styleUrl: './booking-details-summary-section.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingDetailsSummarySectionComponent {
  readonly isFlightService = input.required<boolean>();
  readonly isHotelService = input.required<boolean>();
  readonly isCabService = input.required<boolean>();
  readonly isTrainService = input.required<boolean>();
  readonly isCruiseService = input.required<boolean>();
  readonly isHolidayService = input.required<boolean>();
  readonly isVisaService = input.required<boolean>();
  readonly isInsuranceService = input.required<boolean>();
  readonly isExcursionService = input.required<boolean>();

  readonly flightSegments = input.required<ViewPnrFlightData[]>();
  readonly hotelSummary = input<BookingDetailsHotelView | null>(null);
  readonly cabSummary = input<CabCardData | null>(null);
  readonly trainSummary = input<BookingDetailsTrainView | null>(null);
  readonly cruiseSummary = input<BookingDetailsCruiseView | null>(null);
  readonly holidaySummary = input<BookingCardData | null>(null);
  readonly visaSummary = input<BookingCardData | null>(null);
  readonly insuranceSummary = input<BookingCardData | null>(null);
  readonly excursionSummary = input<BookingCardData | null>(null);
  readonly fallbackBooking = input.required<BookingDetailsViewModel>();
  readonly fallbackServiceType = input.required<string>();
  readonly cabServiceSubtype = input.required<string>();

  readonly holidayTitleKey = SUMMARY_CARD_TITLE_KEYS.HOLIDAY;
  readonly visaTitleKey = SUMMARY_CARD_TITLE_KEYS.VISA;
  readonly insuranceTitleKey = SUMMARY_CARD_TITLE_KEYS.INSURANCE;
  readonly excursionTitleKey = SUMMARY_CARD_TITLE_KEYS.EXCURSION;

  flightSegmentTitle(index: number): string {
    return resolveFlightSegmentTitle(index, this.flightSegments().length);
  }

  trackFlightSegment(index: number, segment: ViewPnrFlightData): string {
    return `${segment.flightNumber}-${index}`;
  }
}
