import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { ManualBookingWizardFacade } from '../../../../services/state/manual-booking-wizard.facade';
import type { OfflineFlightReference, OfflineFlightTripType } from '../../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../../utils/mappers/offline-booking-payload.mapper';
import { isSegmentedFlightTrip } from '../../../../utils/offline-flight-segments.util';
import type { SelectValue } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { FlightItineraryLegFormComponent } from '../flight-itinerary-leg-form/flight-itinerary-leg-form.component';

@Component({
  selector: 'app-flight-details-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    CustomBtnComponent,
    FlightItineraryLegFormComponent,
  ],
  templateUrl: './flight-details-form.component.html',
})
export class FlightDetailsFormComponent implements OnInit, OnDestroy {
  private readonly facade = inject(ManualBookingWizardFacade);
  private readonly subscriptions = new Subscription();

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  get ref(): OfflineFlightReference | null {
    return this.facade.serviceReference() as OfflineFlightReference | null;
  }

  get segments(): FormArray {
    return this.facade.getFlightSegments(this.formGroup);
  }

  get isSegmentedTrip(): boolean {
    return isSegmentedFlightTrip(this.formGroup.get('trip_type')?.value);
  }

  get isMultiCity(): boolean {
    return this.formGroup.get('trip_type')?.value === 'multi_city';
  }

  get airlineOptions() {
    return this.ref?.airlines ? lookupToSelectOptions(this.ref.airlines) : [];
  }

  get airportOptions() {
    return this.ref?.airports ? lookupToSelectOptions(this.ref.airports) : [];
  }

  get tripTypeOptions() {
    return this.facade.getStringRefOptions('trip_types');
  }

  get cabinClassOptions() {
    return this.facade.getStringRefOptions('cabin_classes');
  }

  get fareTypeOptions() {
    return this.facade.getStringRefOptions('fare_types');
  }

  ngOnInit(): void {
    const tripType = this.formGroup.get('trip_type')?.value as OfflineFlightTripType | '';
    if (tripType) {
      this.facade.onFlightTripTypeChange(this.formGroup, tripType);
    }

    this.subscriptions.add(
      this.formGroup.get('trip_type')!.valueChanges.subscribe((value: OfflineFlightTripType | '') => {
        this.facade.onFlightTripTypeChange(this.formGroup, value);
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  getSegmentGroup(index: number): FormGroup {
    return this.segments.at(index) as FormGroup;
  }

  segmentShowError(index: number): (fieldName: string) => boolean {
    return (fieldName: string) => this.showError(`segments.${index}.${fieldName}`);
  }

  onAddSegment(): void {
    this.facade.addFlightSegment(this.formGroup);
  }

  onRemoveSegment(index: number): void {
    this.facade.removeFlightSegment(this.formGroup, index);
  }

  onAirlineChange(value: SelectValue): void {
    const airlineId = Array.isArray(value) ? value[0] : value;
    const airline = this.ref?.airlines?.find((a) => a.id === Number(airlineId));
    if (airline?.code || airline?.iata_code) {
      this.formGroup.patchValue({ airline_code: airline.code ?? airline.iata_code });
    }
  }
}
