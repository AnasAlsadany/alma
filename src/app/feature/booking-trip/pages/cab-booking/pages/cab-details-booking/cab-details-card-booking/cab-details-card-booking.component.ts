import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cab-details-card-booking',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cab-details-card-booking.component.html',
  styleUrl: './cab-details-card-booking.component.css'
})
export class CabDetailsCardBookingComponent {
  cabData = {
    type: 'Premium',
    rating: 4.2,
    model: 'Toyota Innova',
    image: 'assets/FakeImage/Cab model.svg',
    pickUpLocation: 'King Khalid Intl Airport (RUH)',
    pickUpDate: 'Sun, 22 Jun 2025',
    pickUpTime: '11:40',
    dropOffLocation: 'King Khalid Intl Airport (RUH)',
    dropOffDate: 'Mon, 23 Jun 2025',
    dropOffTime: '10:30',
    refundable: true,
    inPolicy: true
  };
}
