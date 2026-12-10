import { Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CabCompleateCardComponent } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import { TabsComponent } from 'src/app/feature/booking-trip/shared/ui/tabs/tabs.component';

const DEFAULT_CAB_DRAWER_CARD = {
  type: 'Premium',
  model: 'Toyota Innova',
  location: 'King Khalid Intl Airport (RUH)',
  dropOffLocation: 'Wadi Laban, Riyadh',
  pickUpDate: 'Sun, 22 Jun 2025',
  pickUpTime: '11:40',
  refundable: false,
  image: 'assets/FakeImage/Cab model.svg',
};

@Component({
  selector: 'app-cancellation-cab-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule, CabCompleateCardComponent, TabsComponent],
  templateUrl: './cancellation-cab-drawer.component.html',
  styleUrl: './cancellation-cab-drawer.component.css',
})
export class CancellationCabDrawerComponent {
  readonly currentTab = signal<string>('FLIGHT_BOOKING.CANCELLATION');

  readonly tabs: string[] = [
    'FLIGHT_BOOKING.CANCELLATION',
    'FLIGHT_BOOKING.OTHER_POLICY',
  ];

  /** Full policy text from vehicle details API (`data.cancellation_policy`). */
  readonly cancellationPolicy = input<string>('');

  readonly cabData = input(DEFAULT_CAB_DRAWER_CARD);

  readonly cabType = input<string>('Rental');
}
