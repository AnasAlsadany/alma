import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import type { SelectOption, SelectValue } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { OfflineFlightReference } from '../../../../services/models/offline-bookings.model';

@Component({
  selector: 'app-flight-itinerary-leg-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './flight-itinerary-leg-form.component.html',
  styleUrl: './flight-itinerary-leg-form.component.css',
})
export class FlightItineraryLegFormComponent {
  @Input({ required: true }) segmentGroup!: FormGroup;
  @Input({ required: true }) legIndex!: number;
  @Input() airportOptions: SelectOption[] = [];
  @Input() flightReference: OfflineFlightReference | null = null;
  @Input() canRemove = false;
  @Input() showError!: (fieldName: string) => boolean;

  @Output() remove = new EventEmitter<void>();

  onFromAirportChange(value: SelectValue): void {
    this.syncAirportIata(value, 'from_location');
  }

  onToAirportChange(value: SelectValue): void {
    this.syncAirportIata(value, 'to_location');
  }

  private syncAirportIata(value: SelectValue, field: 'from_location' | 'to_location'): void {
    const airportId = Array.isArray(value) ? value[0] : value;
    const airport = this.flightReference?.airports?.find((a) => a.id === Number(airportId));
    if (airport?.iata_code || airport?.code) {
      this.segmentGroup.patchValue({ [field]: airport.iata_code ?? airport.code });
    }
  }
}
