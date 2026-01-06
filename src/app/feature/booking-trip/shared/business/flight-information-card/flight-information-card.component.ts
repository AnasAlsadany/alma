import { Component, input } from '@angular/core';
import { IFlight } from '../../../pages/flight-bookings/models/iflight-tab';
import { DatePipe } from '@angular/common';
import { TranslateModule, TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-flight-information-card',
  imports: [DatePipe, TranslateModule, TranslatePipe],
  templateUrl: './flight-information-card.component.html',
  styleUrl: './flight-information-card.component.css'
})
export class FlightInformationCardComponent {
 
  flight = input.required <IFlight>();

}
