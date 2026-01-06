import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hotel-complete-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-complete-card.component.html',
  styleUrl: './hotel-complete-card.component.css'
})
export class HotelCompleteCardComponent {
  hotelData = input<any>({
    name: 'The Ritz-Carlton Dubai International Financial Centre',
    location: 'Downtown Jeddah',
    checkIn: 'Sun, 22 Jun 2025',
    checkOut: 'Sun, 29 Jun 2025',
    policy: 'Non-Refundable',
    policyStatus: 'In Policy',
    image: 'assets/FakeImage/hotel1.svg'
  });
  // hotelData = {
  //   name: 'The Ritz-Carlton Dubai International Financial Centre',
  //   location: 'Downtown Jeddah',
  //   checkIn: 'Sun, 22 Jun 2025',
  //   checkOut: 'Sun, 29 Jun 2025',
  //   policy: 'Non-Refundable',
  //   policyStatus: 'In Policy',
  //   image: 'assets/FakeImage/hotel1.svg'
  // };
}
