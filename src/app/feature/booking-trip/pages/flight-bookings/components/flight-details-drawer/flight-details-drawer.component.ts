import { Component, model, signal, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { IFlight, IFlightTab } from '../../models/iflight-tab';
import { TabsComponent } from '../../../../shared/ui/tabs/tabs.component';
import { FlightInformationCardComponent } from "../../../../shared/business/flight-information-card/flight-information-card.component";
import { CancellationTabComponent } from "./cancellation-tab/cancellation-tab.component";

@Component({
  selector: 'app-flight-details-drawer',
  imports: [TabsComponent, FlightInformationCardComponent, CancellationTabComponent, TranslateModule],
  templateUrl: './flight-details-drawer.component.html',
  styleUrl: './flight-details-drawer.component.css'
})
export class FlightDetailsDrawerComponent {
  readonly currentTab = signal<string>('FLIGHT_BOOKING.FLIGHT_INFORMATION');

  readonly tabs: string[] = [
    'FLIGHT_BOOKING.FLIGHT_INFORMATION',
    'FLIGHT_BOOKING.FARE_RULE',
    'FLIGHT_BOOKING.UPGRADE',
    'FLIGHT_BOOKING.CANCELLATION',
    'FLIGHT_BOOKING.DATE_CHANGE'
  ];

  // Mock Data
 readonly flight :IFlight[] = 
 [{
    date: new Date('2025-06-22T11:40:00'),
    departure: {
      time: '11:40',
      airport: 'Jeddah',
      code: 'JED',
      terminal: 'Terminal 1',
      city: 'Jeddah',
      airportName: "King Abdulaziz Int'l",
    },
    arrival: {
      time: '15:25',
      airport: 'Dubai',
      code: 'DXB',
      terminal: 'Terminal 5',
      city: 'Dubai',
      airportName: "King Khaled Int'l",
    },
    airline: {
      name: 'Saudia',
      code: 'SV | 1096',
      craft: 'Craft: 321',
      logo: '/assets/FakeImage/Logo_of_Saudia 1.png', // placeholder
    },
    duration: '11:40 - 15:25',
    refundable: false,
    class: 'Economy Class',
    fareCode: 'V',
  },
  {
    date: new Date('2025-06-22T11:40:00'),
    departure: {
      time: '11:40',
      airport: 'Jeddah',
      code: 'JED',
      terminal: 'Terminal 1',
      city: 'Jeddah',
      airportName: "King Abdulaziz Int'l",
    },
    arrival: {
      time: '15:25',
      airport: 'Dubai',
      code: 'DXB',
      terminal: 'Terminal 5',
      city: 'Dubai',
      airportName: "King Khaled Int'l",
    },
    airline: {
      name: 'Saudia',
      code: 'SV | 1096',
      craft: 'Craft: 321',
      logo: '/assets/FakeImage/Logo_of_Saudia 1.png', // placeholder
    },
    duration: '11:40 - 15:25',
    refundable: false,
    class: 'Economy Class',
    fareCode: 'V',
  }]
}
