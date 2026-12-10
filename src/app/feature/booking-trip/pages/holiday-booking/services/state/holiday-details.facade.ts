import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { HolidayPackagesService } from '../api/holiday-packages.service';
import { HolidaySearchStore } from './holiday-search.store';
import { HolidayPackageDetails } from '../models/holiday-package.models';
import {
  HolidayItineraryTabData,
  HolidayPolicyTabData,
  HolidaySummaryTabData,
  HolidayTabKey,
} from '../models/holiday-tabs.models';
import { HolidayFarePreview } from '../models/holiday-fare.models';
import { resolveDefaultInsurancePlanId } from '../../utils/holiday-search.utils';

@Injectable({
  providedIn: 'root',
})
export class HolidayDetailsFacade {
  private readonly packagesService = inject(HolidayPackagesService);
  private readonly searchStore = inject(HolidaySearchStore);

  readonly packageDetails = signal<HolidayPackageDetails | null>(null);
  readonly detailsLoading = signal(false);
  readonly detailsError = signal<string | null>(null);

  readonly tabDays = signal<HolidayItineraryTabData | null>(null);
  readonly policyTab = signal<HolidayPolicyTabData | null>(null);
  readonly summaryTab = signal<HolidaySummaryTabData | null>(null);
  readonly tabLoading = signal(false);
  readonly tabError = signal<string | null>(null);
  readonly activeTabKey = signal<HolidayTabKey>('itinerary');

  readonly farePreview = signal<HolidayFarePreview | null>(null);
  readonly fareLoading = signal(false);
  readonly fareError = signal<string | null>(null);

  readonly selectedInsurancePlanId = signal<number | null>(null);

  readonly header = computed(() => this.packageDetails()?.header ?? null);
  readonly gallery = computed(() => this.packageDetails()?.gallery ?? null);
  readonly tabs = computed(() => this.packageDetails()?.tabs ?? []);
  readonly costCenter = computed(() => this.packageDetails()?.cost_center ?? null);
  readonly billingEntity = computed(() => this.packageDetails()?.billing_entity ?? null);
  readonly insurancePlans = computed(
    () => this.packageDetails()?.insurance_plans ?? [],
  );

  loadPackage(packageId: number): void {
    const query = this.searchStore.buildDetailsQuery();
    if (!query.departure_date) {
      this.detailsError.set('Missing search dates');
      return;
    }

    this.detailsLoading.set(true);
    this.detailsError.set(null);

    this.packagesService
      .getPackageDetails(packageId, query)
      .pipe(
        catchError((error) => {
          this.detailsError.set(error?.message || 'Failed to load package details');
          return of(null);
        }),
      )
      .subscribe((details) => {
        this.detailsLoading.set(false);
        this.packageDetails.set(details);
        if (!details) return;

        const insuranceId =
          this.selectedInsurancePlanId() ??
          resolveDefaultInsurancePlanId(details.insurance_plans);
        this.selectedInsurancePlanId.set(insuranceId);

        const defaultTab = (details.default_tab || 'itinerary') as HolidayTabKey;
        this.activeTabKey.set(defaultTab);
        this.loadTab(packageId, defaultTab);
        if (insuranceId != null) {
          this.loadFarePreview(packageId, insuranceId);
        }
      });
  }

  loadTab(packageId: number, tab: HolidayTabKey): void {
    this.activeTabKey.set(tab);
    this.tabLoading.set(true);
    this.tabError.set(null);
    const departureDate = this.searchStore.buildDetailsQuery().departure_date;

    if (tab === 'policy') {
      this.packagesService
        .getPackageTab<HolidayPolicyTabData>(packageId, tab, departureDate)
        .pipe(
          catchError((error) => {
            this.tabError.set(error?.message || 'Failed to load policy');
            return of(null);
          }),
        )
        .subscribe((data) => {
          this.tabLoading.set(false);
          this.policyTab.set(data);
        });
      return;
    }

    if (tab === 'summary') {
      this.packagesService
        .getPackageTab<HolidaySummaryTabData>(packageId, tab, departureDate)
        .pipe(
          catchError((error) => {
            this.tabError.set(error?.message || 'Failed to load summary');
            return of(null);
          }),
        )
        .subscribe((data) => {
          this.tabLoading.set(false);
          this.summaryTab.set(data);
        });
      return;
    }

    this.packagesService
      .getPackageTab<HolidayItineraryTabData>(packageId, tab, departureDate)
      .pipe(
        catchError((error) => {
          this.tabError.set(error?.message || 'Failed to load tab');
          return of(null);
        }),
      )
      .subscribe((data) => {
        this.tabLoading.set(false);
        this.tabDays.set(data);
      });
  }

  loadFarePreview(packageId: number, insurancePlanId: number): void {
    this.fareLoading.set(true);
    this.fareError.set(null);
    this.selectedInsurancePlanId.set(insurancePlanId);

    this.packagesService
      .getFarePreview(this.searchStore.buildFarePreviewRequest(packageId, insurancePlanId))
      .pipe(
        catchError((error) => {
          this.fareError.set(error?.message || 'Failed to load fare preview');
          return of(null);
        }),
      )
      .subscribe((fare) => {
        this.fareLoading.set(false);
        this.farePreview.set(fare);
      });
  }

  reset(): void {
    this.packageDetails.set(null);
    this.detailsLoading.set(false);
    this.detailsError.set(null);
    this.tabDays.set(null);
    this.policyTab.set(null);
    this.summaryTab.set(null);
    this.tabLoading.set(false);
    this.tabError.set(null);
    this.farePreview.set(null);
    this.fareLoading.set(false);
    this.fareError.set(null);
    this.selectedInsurancePlanId.set(null);
  }
}
