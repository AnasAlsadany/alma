import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import type { SelectOption, SelectValue } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { OfflineTrainReference } from '../../../../services/models/offline-bookings.model';

@Component({
  selector: 'app-train-itinerary-leg-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './train-itinerary-leg-form.component.html',
  styleUrl: './train-itinerary-leg-form.component.css',
})
export class TrainItineraryLegFormComponent {
  @Input({ required: true }) segmentGroup!: FormGroup;
  @Input({ required: true }) legIndex!: number;
  @Input() stationOptions: SelectOption[] = [];
  @Input() trainReference: OfflineTrainReference | null = null;
  @Input() canRemove = false;
  @Input() showError!: (fieldName: string) => boolean;

  @Output() remove = new EventEmitter<void>();

  onFromStationChange(value: SelectValue): void {
    this.syncStationName(value, 'from_location');
  }

  onToStationChange(value: SelectValue): void {
    this.syncStationName(value, 'to_location');
  }

  private syncStationName(value: SelectValue, field: 'from_location' | 'to_location'): void {
    const stationId = Array.isArray(value) ? value[0] : value;
    const station = this.trainReference?.stations?.find((s) => s.id === Number(stationId));
    if (station?.name) {
      this.segmentGroup.patchValue({ [field]: station.name });
    }
  }
}
