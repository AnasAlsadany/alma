import { Component, Input, Output, EventEmitter, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface FlightDetailsCardData {
  pnr: string;
  airlineLogo: string;
  airlineName: string;
  flightNumber: string;
  departureDate: string;
  departureCity: string;
  departureAirport: string;
  departureTerminal: string;
  arrivalDate: string;
  arrivalCity: string;
  arrivalAirport: string;
  arrivalTerminal: string;
  duration: string;
  bookedOn: string;
  travelerName?: string;
  fareClass: string;
  seat: string;
  price: string;
  cancellationFee: string;
  changeFee: string;
}

@Component({
  selector: 'app-flight-details-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './flight-details-card.component.html',
  styleUrl: './flight-details-card.component.css',
})
export class FlightDetailsCardComponent {
  @Input({ required: true }) flight!: FlightDetailsCardData;
  @Input() showDownloadTicket = false;
  @Output() cancellationFeeClick = new EventEmitter<FlightDetailsCardData>();
  @Output() changeFeeClick = new EventEmitter<FlightDetailsCardData>();
  @Output() downloadTicketClick = new EventEmitter<FlightDetailsCardData>();
readonly manualBooking = input<boolean>(false);
  onCancellationFee(): void {
    this.cancellationFeeClick.emit(this.flight);
  }

  onChangeFee(): void {
    this.changeFeeClick.emit(this.flight);
  }

  onDownloadTicket(): void {
    this.downloadTicketClick.emit(this.flight);
  }
}
