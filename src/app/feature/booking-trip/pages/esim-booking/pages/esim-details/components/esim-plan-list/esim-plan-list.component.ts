import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import {
  Destination,
  EsimPlanDetail,
  EsimPlanSummary,
  EsimProduct,
} from '../../../../shared/models/esim-catalog.model';
import { EsimCatalogApiService } from '../../../../shared/api/esim-catalog-api.service';
import { EsimBookingStateService } from '../../../../shared/state/esim-booking-state.service';
import {
  esimFlagUrl,
  formatEsimCoverage,
  resolveEsimI18nToken,
  formatEsimDataAllowance,
  formatEsimPrice,
  formatEsimValidity,
} from '../../../../shared/utils/esim-format.util';
import { resolveEsimInPolicy } from '../../../../shared/utils/esim-policy.util';
import { buildEsimPolicyContextParams } from '../../../../shared/utils/esim-policy-context.util';
import { mapEsimBookingFor } from '../../../../shared/utils/esim-booking.util';
import { BookingStateService } from '../../../../../flight-bookings/services/state/booking.state';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import {
  EsimAdditionalInfoDrawerComponent,
} from '../esim-additional-info-drawer/esim-additional-info-drawer.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';

export interface EsimPlanCardItem {
  product: EsimProduct;
  plan: EsimPlanSummary;
}

interface SupportedCountryView {
  name: string;
  image: string | null;
}

@Component({
  selector: 'app-esim-plan-list',
  standalone: true,
  imports: [CommonModule, TranslateModule, DialogComponent, DrawerComponent, EsimAdditionalInfoDrawerComponent, CustomBtnComponent],
  templateUrl: './esim-plan-list.component.html',
  styleUrl: './esim-plan-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimPlanListComponent {
  private readonly catalogApi = inject(EsimCatalogApiService);
  private readonly stateService = inject(EsimBookingStateService);
  private readonly bookingState = inject(BookingStateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly plans = input.required<EsimPlanCardItem[]>();
  readonly destination = input<Destination | null>(null);

  readonly recommendedPlans = computed(() =>
    this.plans().filter((item) => item.plan.is_recommended === true),
  );
  readonly otherPlans = computed(() =>
    this.plans().filter((item) => item.plan.is_recommended !== true),
  );
  readonly hasRecommended = computed(() => this.recommendedPlans().length > 0);

  recommendationMessage(item: EsimPlanCardItem): string | null {
    const message = item.plan.recommended?.message?.trim();
    if (!message) {
      return null;
    }
    if (/\bflight\b|\broute\b/i.test(message)) {
      return 'ESIM_BOOKING.RECOMMENDED_PLAN_HINT';
    }
    return message;
  }

  isRecommendationI18nKey(message: string): boolean {
    return message.startsWith('ESIM_BOOKING.');
  }

  readonly planSelected = output<EsimPlanCardItem>();
  readonly shareClick = output<EsimPlanCardItem>();
  readonly moreInfoClick = output<EsimPlanCardItem>();
  readonly coverageClick = output<EsimPlanCardItem>();

  readonly supportedCountriesModalOpen = signal(false);
  readonly supportedCountriesList = signal<SupportedCountryView[]>([]);

  readonly moreInfoDrawerOpen = signal(false);
  readonly selectedItem = signal<EsimPlanCardItem | null>(null);
  readonly activePlanDetail = signal<EsimPlanDetail | null>(null);

  private readonly planDetailCache = new Map<number, EsimPlanDetail>();

  readonly flagUrl = esimFlagUrl;
  readonly formatData = formatEsimDataAllowance;
  readonly formatValidity = formatEsimValidity;
  readonly formatCoverage = formatEsimCoverage;
  readonly formatPrice = formatEsimPrice;
  readonly resolveI18n = resolveEsimI18nToken;

  isInPolicy(item: EsimPlanCardItem): boolean {
    return resolveEsimInPolicy(null, item.plan, item.product) ?? false;
  }

  onBuyNow(item: EsimPlanCardItem): void {
    this.planSelected.emit(item);
  }

  onShare(item: EsimPlanCardItem, event: Event): void {
    event.stopPropagation();
    this.shareClick.emit(item);
  }

  onMoreInfo(item: EsimPlanCardItem, event: Event): void {
    event.stopPropagation();
    this.moreInfoClick.emit(item);
    this.selectedItem.set(item);
    this.ensurePlanDetail(item.plan.id, () => this.moreInfoDrawerOpen.set(true));
  }

  onCoverageClick(item: EsimPlanCardItem, event: Event): void {
    event.stopPropagation();
    this.coverageClick.emit(item);
    this.ensurePlanDetail(item.plan.id, (detail) => {
      this.supportedCountriesList.set(
        (detail.countries ?? []).map((country) => ({
          name: country.name,
          image: esimFlagUrl(country),
        })),
      );
      this.supportedCountriesModalOpen.set(true);
    });
  }

  closeSupportedCountriesModal(): void {
    this.supportedCountriesModalOpen.set(false);
  }

  onDrawerCoverageClick(): void {
    const item = this.selectedItem();
    if (!item) {
      return;
    }
    this.onCoverageClick(item, new Event('click'));
  }

  private ensurePlanDetail(
    planId: number,
    onReady: (detail: EsimPlanDetail) => void,
  ): void {
    const cached = this.planDetailCache.get(planId);
    if (cached) {
      this.activePlanDetail.set(cached);
      onReady(cached);
      return;
    }

    const searchContext = this.stateService.searchContext();
    const travelers = this.stateService.resolveBookingTravelers();
    const policyContext = buildEsimPolicyContextParams({
      bookingFor:
        searchContext?.booking_for ??
        mapEsimBookingFor(this.bookingState.bookingType()),
      travelers: travelers.length ? travelers : searchContext?.travelers,
      destinationId: searchContext?.destination_id,
      tripDate: searchContext?.trip_date,
    });

    this.catalogApi
      .getPlan(planId, policyContext)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((detail) => {
        this.planDetailCache.set(planId, detail);
        this.activePlanDetail.set(detail);
        onReady(detail);
      });
  }
}
