import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { ManualBookingWizardFacade } from '../../../../services/state/manual-booking-wizard.facade';
import type { OfflineTrainReference, OfflineTrainTripType } from '../../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../../utils/mappers/offline-booking-payload.mapper';
import { isSegmentedTrainTrip } from '../../../../utils/offline-train-segments.util';
import type { SelectValue } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { TrainItineraryLegFormComponent } from '../train-itinerary-leg-form/train-itinerary-leg-form.component';

@Component({
  selector: 'app-train-details-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    CustomBtnComponent,
    TrainItineraryLegFormComponent,
  ],
  templateUrl: './train-details-form.component.html',
})
export class TrainDetailsFormComponent implements OnInit, OnDestroy {
  private readonly facade = inject(ManualBookingWizardFacade);
  private readonly subscriptions = new Subscription();

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  get ref(): OfflineTrainReference | null {
    return this.facade.serviceReference() as OfflineTrainReference | null;
  }

  get segments(): FormArray {
    return this.facade.getTrainSegments(this.formGroup);
  }

  get isSegmentedTrip(): boolean {
    return isSegmentedTrainTrip(this.formGroup.get('trip_type')?.value);
  }

  get isMultiCity(): boolean {
    return this.formGroup.get('trip_type')?.value === 'multi_city';
  }

  get operatorOptions() {
    return this.ref?.operators ? lookupToSelectOptions(this.ref.operators) : [];
  }

  get stationOptions() {
    return this.ref?.stations ? lookupToSelectOptions(this.ref.stations) : [];
  }

  get tripTypeOptions() {
    return this.facade.getStringRefOptions('trip_types');
  }

  get classOptions() {
    return this.facade.getStringRefOptions('classes');
  }

  ngOnInit(): void {
    const tripType = this.formGroup.get('trip_type')?.value as OfflineTrainTripType | '';
    if (tripType) {
      this.facade.onTrainTripTypeChange(this.formGroup, tripType);
    }

    this.subscriptions.add(
      this.formGroup.get('trip_type')!.valueChanges.subscribe((value: OfflineTrainTripType | '') => {
        this.facade.onTrainTripTypeChange(this.formGroup, value);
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
    this.facade.addTrainSegment(this.formGroup);
  }

  onRemoveSegment(index: number): void {
    this.facade.removeTrainSegment(this.formGroup, index);
  }

  onOperatorChange(value: SelectValue): void {
    const operatorId = Array.isArray(value) ? value[0] : value;
    const op = this.ref?.operators?.find((o) => o.id === Number(operatorId));
    if (op?.code) {
      this.formGroup.patchValue({ operator_code: op.code });
    }
  }
}
