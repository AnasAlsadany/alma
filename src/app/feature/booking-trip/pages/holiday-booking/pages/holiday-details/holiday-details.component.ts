import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
  effect,
} from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { TabsComponent } from 'src/app/feature/booking-trip/shared/ui/tabs/tabs.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import { DayCardComponent } from './components/day-card/day-card.component';
import { SummaryCardComponent } from './components/summary-card/summary-card.component';
import {
  HolidayBookingStateService,
  HolidayDetailsFacade,
  HolidaySearchStore,
  HolidayTabKey,
} from '../../services';
import {
  HOLIDAY_TAB_I18N,
  mapFarePreviewToSummary,
  mapItineraryDaysToView,
} from '../../utils/holiday-search.utils';

@Component({
  selector: 'app-holiday-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    TabsComponent,
    DialogComponent,
    InputTextComponent,
    CustomBtnComponent,
    DayCardComponent,
    SummaryCardComponent,
  ],
  templateUrl: './holiday-details.component.html',
  styleUrl: './holiday-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HolidayDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly location = inject(Location);
  private readonly detailsFacade = inject(HolidayDetailsFacade);
  private readonly searchStore = inject(HolidaySearchStore);
  private readonly bookingStateService = inject(HolidayBookingStateService);

  readonly openUpdateNameDialog = signal(false);
  readonly expandedDays = signal<Set<number>>(new Set([1]));
  readonly policyExpanded = signal(false);

  readonly holidayId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly details = this.detailsFacade.packageDetails;
  readonly header = this.detailsFacade.header;
  readonly gallery = this.detailsFacade.gallery;
  readonly loading = this.detailsFacade.detailsLoading;
  readonly tabLoading = this.detailsFacade.tabLoading;
  readonly activeTabKey = this.detailsFacade.activeTabKey;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;

  readonly tripForm: FormGroup = this.fb.group({
    tripName: ['', [Validators.required]],
  });

  readonly tabs = computed(() =>
    this.detailsFacade.tabs().map((tab) => HOLIDAY_TAB_I18N[tab.key] ?? tab.label),
  );

  readonly currentTab = computed(() => HOLIDAY_TAB_I18N[this.activeTabKey()] ?? this.activeTabKey());

  readonly itineraryDays = computed(() =>
    mapItineraryDaysToView(this.detailsFacade.tabDays()?.days),
  );

  readonly policyTab = this.detailsFacade.policyTab;
  readonly summaryDays = computed(() => this.detailsFacade.summaryTab()?.days ?? []);

  readonly visiblePolicyTerms = computed(() => {
    const items = this.policyTab()?.terms_and_conditions?.items ?? [];
    return this.policyExpanded() ? items : items.slice(0, 10);
  });

  readonly fareSummary = computed(() =>
    mapFarePreviewToSummary(this.farePreview(), this.searchStore.effectiveAdults()),
  );

  readonly galleryImages = computed(() => this.gallery()?.images ?? []);
  readonly primaryImage = computed(
    () => this.gallery()?.primary || this.galleryImages()[0]?.url || '',
  );
  readonly secondaryImages = computed(() => this.galleryImages().slice(1, 3));

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const header = this.header();
    return [
      { key: 'HOLIDAY_DETAILS.TRIP_DATE', value: header?.date_range?.from_label || '' },
      { key: 'HOLIDAY_DETAILS.TRIP_ID', value: header?.id ? `#${header.id}` : '' },
      { key: 'HOLIDAY_DETAILS.TRIP_TYPE', value: this.searchStore.bookingFor() },
    ];
  });

  constructor() {
    effect(() => {
      const name = this.header()?.name;
      if (name && !this.tripForm.get('tripName')?.value) {
        this.tripForm.patchValue({ tripName: name });
      }
    });
  }

  ngOnInit(): void {
    const packageId = this.holidayId();
    if (!packageId || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('holidays/list');
      return;
    }
    this.detailsFacade.loadPackage(packageId);
    const headerName = this.header()?.name;
    if (headerName) {
      this.tripForm.patchValue({ tripName: headerName });
    }
  }

  ngOnDestroy(): void {
    this.detailsFacade.reset();
  }

  goBack(): void {
    this.location.back();
  }

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onSaveName(): void {
    if (this.tripForm.valid) {
      this.openUpdateNameDialog.set(false);
    }
  }

  onTabChange(tabLabel: string): void {
    const match = this.detailsFacade.tabs().find((tab) => {
      const key = HOLIDAY_TAB_I18N[tab.key] ?? tab.label;
      return key === tabLabel;
    });
    if (!match) return;
    this.detailsFacade.loadTab(this.holidayId(), match.key as HolidayTabKey);
    this.expandedDays.set(new Set([1]));
  }

  onFareAction(): void {
    const header = this.header();
    if (!header) return;
    const state = this.bookingStateService.stateSnapshot({
      packageId: header.id,
      departureDate: this.searchStore.checkInDate() || header.date_range.from,
      checkInDate: this.searchStore.checkInDate() || header.date_range.from,
      checkOutDate: this.searchStore.checkOutDate() || header.date_range.to,
      adults: this.searchStore.effectiveAdults(),
      children: this.searchStore.children(),
      rooms: this.searchStore.rooms(),
      insurancePlanId: this.detailsFacade.selectedInsurancePlanId(),
      tripName: this.tripForm.get('tripName')?.value || header.name,
    });
    this.routingUtil.navigate(`holidays/details-booking/${header.id}`, { state });
  }

  isDayExpanded(dayNumber: number): boolean {
    return this.expandedDays().has(dayNumber);
  }

  onDayExpandedChange(dayNumber: number, expanded: boolean): void {
    const expandedSet = new Set(this.expandedDays());
    if (expanded) {
      expandedSet.add(dayNumber);
    } else {
      expandedSet.delete(dayNumber);
    }
    this.expandedDays.set(expandedSet);
  }

  togglePolicyExpanded(): void {
    this.policyExpanded.set(!this.policyExpanded());
  }
}
