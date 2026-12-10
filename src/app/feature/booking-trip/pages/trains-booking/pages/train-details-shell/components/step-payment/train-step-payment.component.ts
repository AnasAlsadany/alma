import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  Injector,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs/operators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  BookingDetail,
  BookingPageHeadComponent,
} from 'shared/components/booking-page-head/booking-page-head.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { TripDetailsCardComponent } from 'booking-trip-shared/business/trip-details-card/trip-details-card.component';
import { PaymentOptionsCardComponent } from 'shared/components/cards/payment-options-card/payment-options-card.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  CompanyBillingPrefill,
  mapBillingEntityToPrefill,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { TrainBookingFacade } from '../../../../services/state/train-booking.facade';
import { TrainOptionsFacade } from '../../../../services/state/train-options.facade';
import { TrainsSearchState } from '../../../../services/state/trains-search.state';
import { trainTripDetailsToCardVm } from '../../../../utils/mappers/train-trip-card.mapper';
import {
  buildTrainConfirmationSeatMealSummary,
  travelerNamesFromDraft,
} from '../../../../utils/helpers/train-confirmation-summary.util';
import {
  trainDepartureSectionHeading,
  TrainDepartureSectionHeading,
} from '../../../../utils/helpers/train-departure-section-heading.util';
import { RoutingUtil } from '../../../../../../utils/routing.util';

@Component({
  selector: 'app-train-step-payment',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    LineDetailsCardComponent,
    TripDetailsCardComponent,
    PaymentOptionsCardComponent,
    CompanyBillingDetailsFormComponent,
  ],
  templateUrl: './train-step-payment.component.html',
  styleUrl: './train-step-payment.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrainStepPaymentComponent implements OnInit {
  private readonly trainBookingFacade = inject(TrainBookingFacade);
  private readonly trainOptionsFacade = inject(TrainOptionsFacade);
  private readonly trainsSearchState = inject(TrainsSearchState);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  private readonly billingFormComp = viewChild(CompanyBillingDetailsFormComponent);

  private billingFormWired = false;

  readonly useCorporateWallet = signal(false);
  readonly useAmazonPay = this.trainBookingFacade.useAmazonPay;

  readonly walletBalance = 0;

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

  readonly approvalRedirectPath = computed(() =>
    this.routingUtil.buildRoute('trains/list'),
  );

  readonly billingPrefill = computed<CompanyBillingPrefill | null>(() =>
    mapBillingEntityToPrefill(this.trainBookingFacade.selectedTripDetails()?.billing_entity),
  );

  onBackClick(): void {
    this.routingUtil.navigate('trains/list');
  }

  ngOnInit(): void {
    this.trainBookingFacade.setCurrentStep(4);
    this.trainOptionsFacade.loadOptions();
    this.trainOptionsFacade.ensureTravelersLoaded();

    afterNextRender(
      () => {
        if (this.billingFormWired) {
          return;
        }
        const billingForm = this.billingFormComp()?.form;
        if (!billingForm) {
          return;
        }
        this.billingFormWired = true;
        this.syncBillingToFacade();
        billingForm.valueChanges
          .pipe(debounceTime(100), takeUntilDestroyed(this.destroyRef))
          .subscribe(() => this.syncBillingToFacade());
      },
      { injector: this.injector },
    );
  }

  onCorporateWalletChange(checked: boolean): void {
    this.useCorporateWallet.set(checked);
    if (checked) {
      this.trainBookingFacade.setUseAmazonPay(false);
      this.trainBookingFacade.updatePaymentMethod('wallet');
    } else if (!this.trainBookingFacade.useAmazonPay()) {
      this.trainBookingFacade.updatePaymentMethod(null);
    }
  }

  onAmazonPayChange(checked: boolean): void {
    this.trainBookingFacade.setUseAmazonPay(checked);
    if (checked) {
      this.useCorporateWallet.set(false);
    }
  }

  private syncBillingToFacade(): void {
    const value = this.billingFormComp()?.getFormValue();
    if (!value) {
      return;
    }
    this.trainBookingFacade.updateBillingDetails({
      reasonForTravel: value.reasonForTravel ?? '',
      travelRemarks: value.travelerRemarks ?? '',
      billToClient: value.billToClient ?? false,
    });
  }
}
