import { Component, input, output } from '@angular/core';
import { FlightOptionView } from '../flight-list-main-card/flight-list-main-card.types';

/**
 * Pure UI Component - Flight List Option Card
 * Displays a single flight option within the main card
 */
@Component({
  selector: 'flight-option-card',
  standalone: true,
  imports: [],
  templateUrl: './flight-list-option-card.component.html',
  styleUrl: './flight-list-option-card.component.css'
})
export class FlightListOptionCardComponent {
  readonly option = input.required<FlightOptionView>();
  readonly mainDepartureCode = input<string>('');
  readonly mainArrivalCode = input<string>('');

  readonly clickSelect = output<string>();

  onSelect(): void {
    this.clickSelect.emit(this.option().id);
  }
}
