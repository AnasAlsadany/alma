import { Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { TextareaInputComponent } from 'src/app/shared/components/inputs/textarea-input/textarea-input.component';
import type { TripBookingData } from '../../mock/my-trip-booking.mock';

@Component({
  selector: 'app-my-trips-view-request',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    DrawerComponent,
    CheckboxInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './my-trips-view-request.component.html',
  styleUrl: './my-trips-view-request.component.css',
})
export class MyTripsViewRequestComponent {
  readonly open = model.required<boolean>();
  readonly trip = input.required<TripBookingData>();

  readonly requestHistory = computed(() => [
    { date: '14/05/2025', type: 'Reissue (FullBooking)', status: 'Rejected' },
    { date: '14/05/2025', type: 'Reissue (FullBooking)', status: 'Completed' },
  ]);

  readonly primaryPassengerName = computed(() => this.trip().travellers[0]?.name ?? '');

  readonly refundSectorLabel = computed(() => {
    const trip = this.trip();
    const flight = trip.flight;
    if (flight) {
      const from = `${flight.departure.city} to ${flight.arrival.city}`;
      const date = flight.departure.date || 'Sun, 22 Jun 2025';
      return `${from} (${date})`;
    }

    if (trip.hotel) {
      return `${trip.hotel.hotelName} (${trip.hotel.checkIn})`;
    }

    return trip.tripName;
  });

  readonly remarkText = model<string>('Cancelling trip');
  readonly tmcRemarkText = model<string>('Cancelling trip');
}
