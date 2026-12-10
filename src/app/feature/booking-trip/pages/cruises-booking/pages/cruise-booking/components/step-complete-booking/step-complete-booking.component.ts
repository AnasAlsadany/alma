import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { catchError, of, retry } from 'rxjs';
import { CruiseBookingService } from '../../../../shared/services/cruise-booking.service';
import { BookingSummaryCardComponent } from '../../../../../../shared/business/booking-summary-card/booking-summary-card.component';
import { isCruiseCheckoutOutOfPolicy, mapCruiseCheckoutToCompleteCard } from '../../../../shared/utils/cruise-complete-card.util';
import { buildCruiseCheckoutRequest, CruiseCheckoutService, CruiseSearchStore, resolveCruiseTravelerId } from '../../../../services';

@Component({
  selector: 'app-step-complete-booking',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingSummaryCardComponent,
  ],
  templateUrl: './step-complete-booking.component.html',
  styleUrl: './step-complete-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepCompleteBookingComponent implements OnInit {
  private readonly bookingService = inject(CruiseBookingService);
  private readonly checkoutService = inject(CruiseCheckoutService);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly cruiseData = computed(() =>
    mapCruiseCheckoutToCompleteCard(this.bookingService.checkoutContext(), {
      inPolicy: this.translate.instant('IN_POLICY'),
      outOfPolicy: this.translate.instant('OUT_OF_POLICY'),
    }),
  );

  readonly showOutOfPolicyBadge = computed(() =>
    isCruiseCheckoutOutOfPolicy(this.bookingService.checkoutContext()),
  );

  ngOnInit(): void {
    this.bookingService.setStep(5);
    this.ensureCheckoutContext();
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/hotels/list']);
  }

  private ensureCheckoutContext(): void {
    if (this.bookingService.checkoutContext()?.trip_summary?.name) {
      return;
    }

    const itineraryId = Number(this.route.parent?.snapshot.paramMap.get('id')) || 0;
    if (!itineraryId) {
      return;
    }

    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());

    this.checkoutService
      .getCheckoutContext(
        buildCruiseCheckoutRequest({
          itinerary_id: itineraryId,
          room_id: this.bookingService.selectedRoomProductId(),
          stateroom_id: this.bookingService.selectedStateroomId(),
          stateroom_number: this.bookingService.selectedStateroomNumber(),
          insurance_plan_id: this.bookingService.selectedInsurancePlanId(),
          traveler_id: travelerId,
        }),
      )
      .pipe(
        retry({ count: 2, delay: 1000 }),
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((context) => {
        if (context) {
          this.bookingService.setCheckoutContext(context);
        }
      });
  }
}
