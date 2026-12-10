import { Component, input } from '@angular/core';
import { Flight } from '../../../pages/flight-bookings/services/models/flight-search.model';
import { DatePipe } from '@angular/common';
import { TranslateModule, TranslatePipe } from '@ngx-translate/core';
import { FirstTwoWordsPipe } from 'shared/pipes/first-two-words.pipe';

@Component({
  selector: 'app-flight-information-card',
  imports: [DatePipe, TranslateModule, TranslatePipe, FirstTwoWordsPipe],
  templateUrl: './flight-information-card.component.html',
  styleUrl: './flight-information-card.component.css'
})
export class FlightInformationCardComponent {
  flight = input.required<Flight>();
}
