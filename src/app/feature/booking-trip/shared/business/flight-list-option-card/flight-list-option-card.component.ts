import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface FlightOptionView {
  id: string;
  departureTime: string;
  arrivalTime: string;
  flightNumber: string;
  duration: string;
  seatsLeft: number;
  labels: string[];
  isSelected?: boolean;
}

@Component({
  selector: 'flight-option-card',
  imports: [],
  templateUrl: './flight-list-option-card.component.html',
  styleUrl: './flight-list-option-card.component.css'
})
export class FlightListOptionCardComponent {
  @Input() option!: FlightOptionView;
  @Input() mainDepartureCode = '';
  @Input() mainArrivalCode = '';

  @Output() clickSelect = new EventEmitter<string>();

  select() {
    this.clickSelect.emit(this.option.id);
  }
}
