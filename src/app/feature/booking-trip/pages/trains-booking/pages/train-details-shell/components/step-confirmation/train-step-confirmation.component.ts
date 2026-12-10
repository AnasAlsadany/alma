import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  BookingDetail,
  BookingPageHeadComponent,
} from 'shared/components/booking-page-head/booking-page-head.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { StepConformationMultiServiceCardComponent } from 'src/app/feature/booking-trip/shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component';
import { NoPolicyCorpStaffPaymentComponent } from 'booking-trip-shared/business/no-policy-corp-staff-payment/no-policy-corp-staff-payment.component';
import { PaymentOptionsCardComponent } from 'shared/components/cards/payment-options-card/payment-options-card.component';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { TripDetailsCardComponent } from 'booking-trip-shared/business/trip-details-card/trip-details-card.component';
import { TrainBookingFacade } from '../../../../services/state/train-booking.facade';
import { TrainOptionsFacade } from '../../../../services/state/train-options.facade';
import { TrainsSearchState } from '../../../../services/state/trains-search.state';
import { RoutingUtil } from '../../../../../../utils/routing.util';
import { trainTripDetailsToCardVm } from '../../../../utils/mappers/train-trip-card.mapper';
import {
  buildTrainConfirmationSeatMealSummary,
  travelerNamesFromDraft,
} from '../../../../utils/helpers/train-confirmation-summary.util';
import {
  trainDepartureSectionHeading,
  TrainDepartureSectionHeading,
} from '../../../../utils/helpers/train-departure-section-heading.util';

@Component({
  selector: 'app-train-step-confirmation',
  standalone: true,
  templateUrl: './train-step-confirmation.component.html',
  styleUrls: ['./train-step-confirmation.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    BookingPageHeadComponent,
    LineDetailsCardComponent,
    TranslateModule,
    // StepConformationMultiServiceCardComponent,
    NoPolicyCorpStaffPaymentComponent,
    PaymentOptionsCardComponent,
    TripDetailsCardComponent,
  ],
})
export class TrainStepConfirmationComponent implements OnInit {
  private readonly trainBookingFacade = inject(TrainBookingFacade);
  private readonly trainOptionsFacade = inject(TrainOptionsFacade);
  private readonly trainsSearchState = inject(TrainsSearchState);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly translate = inject(TranslateService);

  readonly bookingFor = signal<'Personal' | 'Business' | 'Guest' | 'LTA' | 'Direct'>(
    'Personal',
  );
  readonly flightType = signal<'One Way' | 'Round Trip' | 'Multi City'>('One Way');
  readonly outOfPolicy = signal<boolean>(true);

  readonly isCorporateOrStaff = computed(() => {
    const user = this.authService.getCurrentUser();
    if (!user?.role) {
      return false;
    }
    const role = user.role.toLowerCase();
    return role === 'corporate_admin' || role === 'employee';
  });

  readonly shouldShowPersonalSection = computed(() => this.isCorporateOrStaff());

  readonly tripNameDisplay = computed(() => {
    const name = this.trainBookingFacade.bookingDraft().trip_name?.trim();
    return name ? name : this.translate.instant('TRAIN_BOOKING.TRIP_DETAILS');
  });

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const rows: BookingDetail[] = [];
    const c = this.trainsSearchState.criteria();
    const trip = this.trainBookingFacade.selectedTripDetails();
    const trainId = this.trainBookingFacade.selectedTrainId();

    if (c?.departure_date) {
      rows.push({
        key: 'HOME_SEARCH.DEPARTURE',
        value: c.departure_date,
      });
    }
    if (trainId != null) {
      rows.push({
        key: 'FLIGHT_BOOKING.TRIP_ID',
        value: `#${trainId}`,
      });
    }
    const tt = trip?.trip_type ?? 'one_way';
    const tripKey =
      tt === 'round_trip'
        ? 'HOME_SEARCH.TRIP.ROUND_TRIP'
        : tt === 'multi_city'
          ? 'HOME_SEARCH.TRIP.MULTI_CITY'
          : 'HOME_SEARCH.TRIP.ONE_WAY';
    rows.push({
      key: 'MENU.CORPORATE.TRIP_TYPE',
      value: this.translate.instant(tripKey),
    });
    return rows;
  });

  readonly travelerLineDetails = computed(() => {
    const draft = this.trainBookingFacade.bookingDraft();
    const refs = draft.travelers ?? [];
    return travelerNamesFromDraft(refs, (id) => {
      const t = this.trainOptionsFacade.getTravelerById(id);
      return t?.name?.trim() ? t.name : null;
    });
  });

  readonly seatAndMealDescription = computed(() => {
    const draft = this.trainBookingFacade.bookingDraft();
    const legs = this.trainBookingFacade.flattenedSegments();
    const map = this.trainBookingFacade.tripDetailsById();
    return buildTrainConfirmationSeatMealSummary(
      draft.segments ?? [],
      legs,
      map,
      (key, params) => this.translate.instant(key, params),
    );
  });

  readonly tripCardVms = computed(() => {
    const policy = this.trainBookingFacade.selectedTripDetails()?.policy;
    return this.trainBookingFacade
      .flattenedSegments()
      .map((leg) => trainTripDetailsToCardVm(leg, policy));
  });

  tripCardHeading(cardIndex: number): TrainDepartureSectionHeading {
    return trainDepartureSectionHeading(
      cardIndex,
      this.trainsSearchState.criteria()?.search_type,
      this.tripCardVms().length,
    );
  }

  ngOnInit(): void {
    this.trainBookingFacade.setCurrentStep(3);
    this.trainOptionsFacade.loadOptions();
    this.trainOptionsFacade.ensureTravelersLoaded();
  }

  backtohome(): void {
    this.router.navigate(['../payment'], { relativeTo: this.route });
  }

  onBackClick(): void {
    this.routingUtil.navigate('trains/list');
  }

  onActionClick(): void {
    this.routingUtil.navigate('train');
  }
}
