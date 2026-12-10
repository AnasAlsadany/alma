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
    const t = this.trip();
    const from = `${t.flight.departure.city} to ${t.flight.arrival.city}`;
    const date = 'Sun, 22 Jun 2025';
    return `${from} (${date})`;
  });

  readonly remarkText = model<string>('Cancelling trip');
  readonly tmcRemarkText = model<string>('Cancelling trip');
}
