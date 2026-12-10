import { Component, computed, DestroyRef, signal, inject, ViewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, finalize, of } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

// Shared Components
import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';

// Internal Components
import {
  CabDetailsCardBookingComponent,
  CabDriverDetailsComponent,
  CancellationCabDrawerComponent,
} from '.';
import type { CabDetailsCardVm } from './cab-details-card-booking/cab-details-card-booking.component';
import { CAB_BOOKING_MOCK } from '../../cab-booking.mock';
import { RoutingUtil } from '../../../../utils/routing.util';
import { resolveCabIsInPolicy } from '../../utils/cab-search.utils';
import { CAB_DETAILS_TRANSLATION_KEYS } from './constants/cab-details-booking.constants';
import {
  CabSearchStore,
  CabsApiService,
  CabsType,
  toCabsType,
} from '../../services';
import type { CabSearchStoreState } from '../../services/state/cab-search.store';
import type {
  BaseFare,
  Discount,
  OtherService,
} from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';

export interface CabVehicleInsuranceVm {
  available: boolean;
  cost: number;
  currency: string;
  type: string;
  description: string;
  default_provider_id: number;
  default_provider_name: string;
  mandatory: boolean;
}

@Component({
  selector: 'app-cab-details-booking',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    DialogComponent,
    InputTextComponent,
    CustomBtnComponent,
    DrawerComponent,
    CabDetailsCardBookingComponent,
    CabDriverDetailsComponent,
    CancellationCabDrawerComponent,
    CurrencyPipe,
  ],
  templateUrl: './cab-details-booking.component.html',
  styleUrl: './cab-details-booking.component.css',
})
export class CabDetailsBookingComponent {
  // --- Dependencies ---
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cabSearchStore = inject(CabSearchStore);
  private readonly cabsApi = inject(CabsApiService);
  private readonly fb = inject(FormBuilder);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly translate = inject(TranslateService);

  @ViewChild(CabDriverDetailsComponent)
  private driverDetailsRef?: CabDriverDetailsComponent;

  tripName = signal<any>(null);
  readonly fareValidationError = signal<string | null>(null);
  // --- Writable State ---
  readonly vehicleDetails = signal<unknown>(null);
  readonly detailsLoading = signal(false);
  readonly detailsError = signal<string | null>(null);
  readonly openUpdateNameDialog = signal(false);
  readonly openCancellationDrawer = signal(false);

  // --- Derived / Computed ---

  readonly cabType = computed<'Rental' | 'Transfer'>(() =>
    toCabsType(this.resolveServiceTypeRaw()) === CabsType.Transfer ? 'Transfer' : 'Rental',
  );

  readonly showDriverDetailsSection = computed(() =>
    toCabsType(this.resolveServiceTypeRaw()) === CabsType.Rental,
  );

  readonly showFreeCancellation = computed(() =>
    this.resolveCancellationPolicies(this.vehicleDetails()).some(
      (p) => p['fee_type'] === 'none',
    ),
  );

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const s = this.cabSearchStore.state();
    const apiData = this.unwrapDetailsData(this.vehicleDetails());
    const pickupRaw =
      s.pickupDate ??
      (typeof apiData?.['pickup_date'] === 'string' ? apiData['pickup_date'] : '') ??
      '';

    const departureDate = this.formatDepartureDateForHead(pickupRaw);
    const rows: BookingDetail[] = [];

    if (departureDate) {
      rows.push({
        key: CAB_DETAILS_TRANSLATION_KEYS.DEPARTURE_DATE,
        value: departureDate,
      });
    }

    rows.push(
      { key: CAB_DETAILS_TRANSLATION_KEYS.TRIP_ID, value: '#1120' },
      { key: CAB_DETAILS_TRANSLATION_KEYS.TRIP_TYPE, value: 'Business' },
    );

    return rows;
  });

  readonly cardVm = computed<CabDetailsCardVm>(() => {
    const raw = this.vehicleDetails();
    const unwrapped = this.unwrapVehicleDetailsPayload(raw);
    const mapped = this.mapDetailsToCardVm(unwrapped, this.cabSearchStore.state());
    return this.applyCabCardDisplayDefaults(mapped, unwrapped != null);
  });

  readonly detailsData = computed(() => this.unwrapDetailsData(this.vehicleDetails()));

  readonly pricingFromDetails = computed(() => {
    const d = this.detailsData();
    const p = d?.['pricing'] as Record<string, unknown> | undefined;
    if (!p || typeof p !== 'object') return null;
    return {
      rental_days: this.toNum(p['rental_days']),
      distance_km: this.toNum(p['distance_km']),
      daily_fare: this.toNum(p['daily_fare']),
      distance_fare: this.toNum(p['distance_fare']),
      base_fare: this.toNum(p['base_fare']),
      other_services: this.toNum(p['other_services']),
      insurance_amount: this.toNum(p['insurance_amount']),
      taxes_fees: this.toNum(p['taxes_fees']),
      platform_fee: this.toNum(p['platform_fee']),
      discount_amount: this.toNum(p['discount_amount']),
      discount_percentage: this.toNum(p['discount_percentage']),
      total: this.toNum(p['total']),
    };
  });

  readonly cancellationPolicyText = computed(() => {
    const d = this.detailsData();
    const t = d?.['cancellation_policy'];
    return typeof t === 'string' && t.trim().length > 0 ? t : '';
  });

  readonly insuranceVm = computed((): CabVehicleInsuranceVm | null => {
    const ins = this.resolveInsuranceRaw(this.vehicleDetails());
    if (!ins || !this.isTruthyApiFlag(ins['available'])) return null;
    return {
      available: true,
      cost: this.toNum(ins['cost']),
      currency: String(ins['currency'] ?? 'SAR'),
      type: String(ins['type'] ?? ''),
      description: String(ins['description'] ?? ''),
      default_provider_id: this.toNum(ins['default_provider_id']),
      default_provider_name: String(ins['default_provider_name'] ?? ''),
      mandatory: this.isTruthyApiFlag(ins['mandatory']),
    };
  });

  readonly drawerCabData = computed(() => {
    const vm = this.cardVm();
    const details = this.unwrapVehicleDetailsPayload(this.vehicleDetails());
    const isInPolicy = resolveCabIsInPolicy(details);
    return {
      type: vm.type,
      model: vm.model,
      location: vm.pickUpLocation,
      dropOffLocation: vm.dropOffLocation,
      pickUpDate: vm.pickUpDate,
      pickUpTime: vm.pickUpTime,
      refundable: vm.refundable,
      ...(typeof isInPolicy === 'boolean' ? { isInPolicy } : {}),
      image: vm.image,
    };
  });

  readonly fareBaseFare = computed<BaseFare>(() => {
    const p = this.pricingFromDetails();
    if (!p) return CAB_BOOKING_MOCK.cabDetailsPrice.baseFare as BaseFare;
    const out: BaseFare = { 'CAB_BOOKING.FARE_BASE': p.base_fare };
    if (p.distance_fare > 0) out['CAB_BOOKING.FARE_DISTANCE'] = p.distance_fare;
    return out;
  });

  readonly fareOtherServices = computed<OtherService[]>(() => {
    const p = this.pricingFromDetails();
    if (!p) return [...CAB_BOOKING_MOCK.cabDetailsPrice.otherServices] as OtherService[];
    const services: OtherService[] = [];
    if (p.other_services > 0) {
      services.push({ name: 'FLIGHT_BOOKING.FARE_SUMMARY_OGB.OTHER_SERVICES', amount: p.other_services });
    }
    if (p.insurance_amount > 0) {
      services.push({ name: 'CAB_BOOKING.INSURANCE', amount: p.insurance_amount });
    }
    if (p.taxes_fees > 0) {
      services.push({ name: 'CAB_BOOKING.TAXES_FEES', amount: p.taxes_fees });
    }
    if (p.platform_fee > 0) {
      services.push({ name: 'CAB_BOOKING.PLATFORM_FEE', amount: p.platform_fee });
    }
    return services;
  });

  readonly fareDiscounts = computed<Discount>(() => {
    const p = this.pricingFromDetails();
    if (!p) return CAB_BOOKING_MOCK.cabDetailsPrice.discounts as Discount;
    return { percentage: p.discount_percentage, amount: p.discount_amount };
  });

  readonly fareTotalCost = computed(() => {
    const p = this.pricingFromDetails();
    return p ? p.total : CAB_BOOKING_MOCK.cabDetailsPrice.totalCost;
  });

  // --- Form ---
  readonly tripForm = this.fb.group({
    tripName: [null, [Validators.required]],
  });

  constructor() {
    this.initVehicle();
  }

  // --- Actions ---

  goBack(): void {
    this.routingUtil.navigate('cabs/list');
  }

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onSaveName(): void {
    if (this.tripForm.valid) {
      this.openUpdateNameDialog.set(false);
    }
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action !== 'continue') {
      return;
    }

    if (this.showDriverDetailsSection()) {
      const driverForm = this.driverDetailsRef;
      if (!driverForm?.validateAndTouch()) {
        this.fareValidationError.set(
          this.translate.instant('PLEASE_FILL_IN_ALL_REQUIRED_FIELDS'),
        );
        document
          .getElementById('cab-driver-details-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      this.cabSearchStore.setDriverDetails(driverForm.getFormData());
    }

    this.fareValidationError.set(null);
    const vehicleId =
      this.route.snapshot.paramMap.get('id') ??
      this.cabSearchStore.vehicleId();
    this.routingUtil.navigate(`cabs/complete-booking/${vehicleId}`);
  }

  onDriverFormInteraction(): void {
    this.fareValidationError.set(null);
  }

  private formatDepartureDateForHead(iso: string): string {
    if (!iso?.trim()) return '';
    const date = new Date(iso);
    if (isNaN(date.getTime())) return iso.trim();
    return date.toLocaleDateString(this.translate.currentLang || 'en', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  formatInsuranceType(type: string): string {
    if (!type?.trim()) return '';
    return type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  // --- Private Helpers ---

  private initVehicle(): void {
    const idRaw = this.route.snapshot.paramMap.get('id');
    const numId = idRaw ? Number(idRaw) : NaN;

    if (Number.isFinite(numId) && numId > 0) {
      this.cabSearchStore.updateState({ vehicleId: numId });
    }

    if (!idRaw) {
      this.detailsError.set('Missing vehicle id');
      return;
    }

    const detailsBody = this.cabSearchStore.buildDetailsRequestPayload();
    if (!detailsBody) {
      this.detailsError.set('Missing search criteria for vehicle details');
      return;
    }

    this.detailsLoading.set(true);
    this.cabsApi
      .details(toCabsType(this.resolveServiceTypeRaw()), idRaw, detailsBody)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((err: { message?: string }) => {
          this.detailsError.set(err?.message ?? 'Unable to load vehicle details');
          return of(null);
        }),
        finalize(() => this.detailsLoading.set(false)),
      )
      .subscribe((body) => this.vehicleDetails.set(body));
  }

  private resolveServiceTypeRaw(): string | undefined {
    const fromState = (history.state as { cabsServiceType?: CabsType })?.cabsServiceType;
    const fromCriteria = this.cabSearchStore.searchCriteria()?.service_type;
    const fromStore = this.cabSearchStore.serviceType();
    const pick = fromState ?? fromCriteria ?? fromStore;
    return pick != null && pick !== '' ? String(pick) : undefined;
  }

  private unwrapDetailsData(res: unknown): Record<string, unknown> | null {
    if (res == null || typeof res !== 'object') return null;
    const root = res as Record<string, unknown>;
    const data = root['data'];
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
    return null;
  }

  private unwrapVehicleDetailsPayload(res: unknown): Record<string, unknown> | null {
    if (res == null || typeof res !== 'object') return null;
    const root = res as Record<string, unknown>;

    const data = root['data'];
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const d = data as Record<string, unknown>;
      const vehicle = d['vehicle'];
      if (vehicle && typeof vehicle === 'object' && !Array.isArray(vehicle)) {
        return vehicle as Record<string, unknown>;
      }
      if (d['vehicle_name'] != null || d['vehicle_type'] != null) return d;
    }

    const directVehicle = root['vehicle'];
    if (directVehicle && typeof directVehicle === 'object' && !Array.isArray(directVehicle)) {
      return directVehicle as Record<string, unknown>;
    }

    if (root['vehicle_name'] != null || root['vehicle_type'] != null) return root;
    return null;
  }

  private mapDetailsToCardVm(
    api: Record<string, unknown> | null,
    s: CabSearchStoreState,
  ): CabDetailsCardVm {
    const pickup = api?.['pickup_location'] as Record<string, unknown> | undefined;
    const dropoff = api?.['dropoff_location'] as Record<string, unknown> | undefined;
    const ratingRaw = api?.['rating'];

    return {
      type: String(api?.['vehicle_type'] ?? api?.['vehicle_category'] ?? ''),
      rating:
        typeof ratingRaw === 'string' || typeof ratingRaw === 'number'
          ? Number(ratingRaw)
          : 0,
      model: String(api?.['vehicle_name'] ?? api?.['model'] ?? ''),
      image: String(api?.['vehicle_image'] ?? api?.['image'] ?? 'assets/FakeImage/Cab model.svg'),
      pickUpLocation: String(pickup?.['name'] ?? pickup?.['address'] ?? s.pickupCity ?? ''),
      pickUpDate: String(api?.['pickup_date'] ?? s.pickupDate ?? ''),
      pickUpTime: String(api?.['pickup_time'] ?? s.pickupTime ?? ''),
      dropOffLocation: String(dropoff?.['name'] ?? dropoff?.['address'] ?? s.dropoffCity ?? ''),
      dropOffDate: String(api?.['dropoff_date'] ?? s.returnDate ?? ''),
      dropOffTime: String(api?.['dropoff_time'] ?? s.dropoffTime ?? ''),
      refundable: Boolean(api?.['is_refundable'] ?? api?.['refundable']),
      inPolicy: resolveCabIsInPolicy(api) ?? false,
    };
  }

  private applyCabCardDisplayDefaults(
    vm: CabDetailsCardVm,
    hasVehiclePayload: boolean,
  ): CabDetailsCardVm {
    const m = CAB_BOOKING_MOCK.cabData;
    const blank = (v: string) => v.trim() === '';
    const noCoreText =
      blank(vm.type) && blank(vm.model) && blank(vm.pickUpLocation) && blank(vm.dropOffLocation);

    if (!hasVehiclePayload || noCoreText) {
      return {
        type: m.type,
        model: m.model,
        rating: 4.5,
        image: m.image,
        pickUpLocation: m.location,
        pickUpDate: m.pickUpDate,
        pickUpTime: m.pickUpTime,
        dropOffLocation: m.dropOffLocation,
        dropOffDate: m.pickUpDate,
        dropOffTime: m.pickUpTime,
        refundable: m.refundable,
        inPolicy: m.inPolicy,
      };
    }

    return {
      ...vm,
      rating: Number.isFinite(vm.rating) && vm.rating > 0 ? vm.rating : 4.5,
      type: blank(vm.type) ? m.type : vm.type,
      model: blank(vm.model) ? m.model : vm.model,
      image: blank(vm.image) ? m.image : vm.image,
      pickUpLocation: blank(vm.pickUpLocation) ? m.location : vm.pickUpLocation,
      pickUpDate: blank(vm.pickUpDate) ? m.pickUpDate : vm.pickUpDate,
      pickUpTime: blank(vm.pickUpTime) ? m.pickUpTime : vm.pickUpTime,
      dropOffLocation: blank(vm.dropOffLocation) ? m.dropOffLocation : vm.dropOffLocation,
      dropOffDate: blank(vm.dropOffDate) ? m.pickUpDate : vm.dropOffDate,
      dropOffTime: blank(vm.dropOffTime) ? m.pickUpTime : vm.dropOffTime,
    };
  }

  private resolveInsuranceRaw(res: unknown): Record<string, unknown> | null {
    const vehicle = this.unwrapVehicleDetailsPayload(res);
    const policy = vehicle?.['policy'] as Record<string, unknown> | undefined;
    const fromPolicy = policy?.['insurance'];
    if (fromPolicy && typeof fromPolicy === 'object' && !Array.isArray(fromPolicy)) {
      return fromPolicy as Record<string, unknown>;
    }
    const d = this.unwrapDetailsData(res);
    const topLevel = d?.['insurance'];
    if (topLevel && typeof topLevel === 'object' && !Array.isArray(topLevel)) {
      return topLevel as Record<string, unknown>;
    }
    return null;
  }

  private resolveCancellationPolicies(res: unknown): Record<string, unknown>[] {
    const vehicle = this.unwrapVehicleDetailsPayload(res);
    const policy = vehicle?.['policy'] as Record<string, unknown> | undefined;
    const fromPolicy = policy?.['cancellation_policies'];
    if (Array.isArray(fromPolicy)) return fromPolicy as Record<string, unknown>[];
    const d = this.unwrapDetailsData(res);
    const topLevel = d?.['cancellation_policies'];
    if (Array.isArray(topLevel)) return topLevel as Record<string, unknown>[];
    return [];
  }

  private isTruthyApiFlag(value: unknown): boolean {
    if (value === true || value === 1) return true;
    if (value === false || value === 0 || value == null) return false;
    if (typeof value === 'string') {
      const s = value.trim().toLowerCase();
      if (s === 'false' || s === '0' || s === '') return false;
      if (s === 'true' || s === '1') return true;
    }
    return Boolean(value);
  }

  private toNum(value: unknown, fallback = 0): number {
    if (typeof value === 'number' && !Number.isNaN(value)) return value;
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }
}
