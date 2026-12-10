import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'src/app/shared/components/page-head/page-head.component';
import { FlightDetailsCardComponent } from 'src/app/shared/components/cards/flight-details-card/flight-details-card.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import {
  EXISTING_TRIP_MANUAL_MOCK,
  TRAVELER_OPTIONS_MANUAL,
  type ExistingTripManualData,
} from '../mock/existing-trip-manual.mock';

@Component({
  selector: 'app-existing-trip-manual',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    PageHeadComponent,
    FlightDetailsCardComponent,
    SelectInputComponent,
  ],
  templateUrl: './existing-trip-manual.component.html',
  styleUrl: './existing-trip-manual.component.css',
})
export class ExistingTripManualComponent {
  readonly tripData = signal<ExistingTripManualData>(EXISTING_TRIP_MANUAL_MOCK);
  readonly travelerOptions = TRAVELER_OPTIONS_MANUAL;

  selectedTravelers: string[] = [...EXISTING_TRIP_MANUAL_MOCK.travelers];

  /** Options for the disabled traveler multi-select (value = label for binding selectedTravelers) */
  get travelerSelectOptions(): SelectOption[] {
    return this.travelerOptions.map((o) => ({ value: o.label, label: o.label }));
  }

  removeTraveler(traveler: string): void {
    this.selectedTravelers = this.selectedTravelers.filter((t) => t !== traveler);
  }

  onAddTraveler(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const value = select.value;
    if (value && !this.selectedTravelers.includes(value)) {
      this.selectedTravelers = [...this.selectedTravelers, value];
    }
    select.value = '';
  }
}
