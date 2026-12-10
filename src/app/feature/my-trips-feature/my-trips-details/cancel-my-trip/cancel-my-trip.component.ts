import {
  Component,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { TabsComponent } from 'src/app/feature/booking-trip/shared/ui/tabs/tabs.component';
import { SelectInputComponent, type SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'src/app/shared/components/inputs/textarea-input/textarea-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { BookingStepperComponent, type BookingStep } from 'src/app/shared/components/booking-stepper/booking-stepper.component';
import { ModifyFlightSegmentCardComponent } from '../../modify-my-trip/modify-flight-segment-card/modify-flight-segment-card.component';

import type {
  CancellationData,
  CancellationFlightSegment,
} from '../../mock/cancel-my-trip.mock';

type ServiceTab = 'FLIGHT' | 'CABS' | 'HOTEL';

@Component({
  selector: 'app-cancel-my-trip',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    DrawerComponent,
    TabsComponent,
    SelectInputComponent,
    TextareaInputComponent,
    CheckboxInputComponent,
    CustomBtnComponent,
    BookingSummaryCardComponent,
    BookingStepperComponent,
    ModifyFlightSegmentCardComponent,
  ],
  templateUrl: './cancel-my-trip.component.html',
  styleUrl: './cancel-my-trip.component.css',
})
export class CancelMyTripComponent {
  private readonly translate = inject(TranslateService);

  readonly open = model.required<boolean>();
  readonly data = input.required<CancellationData>();

  readonly currentStep = signal<1 | 2>(1);
  readonly activeTab = signal<string>('FLIGHT');
  readonly selectAllServices = signal(false);

  readonly steps: BookingStep[] = [
    { number: 1, label: this.translate.instant('MY_TRIPS.CANCEL.SELECT_SERVICES') },
    { number: 2, label: this.translate.instant('MY_TRIPS.CANCEL.CANCELLATION_CHARGE') },
  ];

  readonly selectedDeparture = signal(false);
  readonly selectedReturn = signal(false);
  readonly selectedCabs = signal<Set<string>>(new Set());
  readonly selectedHotel = signal(false);

  readonly remark = signal('');
  readonly importantOption = signal('proceed_anyway');

  readonly tabs: string[] = ['FLIGHT', 'CABS', 'HOTEL'];

  readonly passengerOptions = computed<SelectOption[]>(() => {
    const d = this.data();
    return d.passengers.map((p) => ({ value: p.id, label: p.name }));
  });

  readonly selectedPassengerIds = signal<string[]>([]);

  get selectedPassengerIdsValue(): string[] {
    return this.selectedPassengerIds();
  }

  set selectedPassengerIdsValue(val: string[]) {
    this.selectedPassengerIds.set(val);
  }

  get remarkValue(): string {
    return this.remark();
  }

  set remarkValue(val: string) {
    this.remark.set(val);
  }

  get importantOptionValue(): string {
    return this.importantOption();
  }

  set importantOptionValue(val: string) {
    this.importantOption.set(val);
  }

  readonly importantOptions: SelectOption[] = [
    { value: 'proceed_anyway', label: 'Proceed with the request anyway' },
    { value: 'cancel_request', label: 'Cancel the request' },
  ];

  readonly selectedRefundSegment = computed<CancellationFlightSegment | null>(() => {
    const d = this.data();
    if (this.selectedReturn()) return d.returnFlight ?? null;
    if (this.selectedDeparture()) return d.departureFlight;
    return null;
  });

  readonly hotelCardData = computed(() => {
    const h = this.data().hotel;
    if (!h) return null;
    return {
      name: h.name,
      location: h.location,
      image: h.image,
      checkIn: h.checkIn,
      checkOut: h.checkOut,
      policy: h.policy,
      policyStatus: h.policyStatus,
    };
  });

  onSelectAllChange(val: boolean): void {
    this.selectAllServices.set(val);
    if (val) {
      this.selectedDeparture.set(true);
      this.selectedReturn.set(!!this.data().returnFlight);
      const cabIds = new Set(this.data().cabs.map((c) => c.id));
      this.selectedCabs.set(cabIds);
      this.selectedHotel.set(!!this.data().hotel);
    } else {
      this.selectedDeparture.set(false);
      this.selectedReturn.set(false);
      this.selectedCabs.set(new Set());
      this.selectedHotel.set(false);
    }
  }

  toggleCab(id: string): void {
    this.selectedCabs.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  isCabSelected(id: string): boolean {
    return this.selectedCabs().has(id);
  }

  onNext(): void {
    this.currentStep.set(2);
  }

  onPrevious(): void {
    this.currentStep.set(1);
  }

  onCancel(): void {
    this.resetState();
    this.open.set(false);
  }

  onSendRequest(): void {
    console.log('Cancellation request sent', {
      passengers: this.selectedPassengerIds(),
      departure: this.selectedDeparture(),
      return: this.selectedReturn(),
      cabs: Array.from(this.selectedCabs()),
      hotel: this.selectedHotel(),
      remark: this.remark(),
      importantOption: this.importantOption(),
    });
    this.resetState();
    this.open.set(false);
  }

  getFlightTimeRange(seg: CancellationFlightSegment): string {
    return `${seg.departure.time} - ${seg.arrival.time}`;
  }

  private resetState(): void {
    this.currentStep.set(1);
    this.activeTab.set('FLIGHT');
    this.selectAllServices.set(false);
    this.selectedDeparture.set(false);
    this.selectedReturn.set(false);
    this.selectedCabs.set(new Set());
    this.selectedHotel.set(false);
    this.selectedPassengerIds.set([]);
    this.remark.set('');
    this.importantOption.set('proceed_anyway');
  }
}
