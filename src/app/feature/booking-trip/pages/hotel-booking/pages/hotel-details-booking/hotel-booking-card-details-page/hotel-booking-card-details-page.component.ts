import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hotel-booking-card-details-page',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-booking-card-details-page.component.html',
  styleUrl: './hotel-booking-card-details-page.component.css'
})
export class HotelBookingCardDetailsPageComponent {
  hotelData = {
    name: 'The Ritz-Carlton Dubai International Financial Centre',
    location: 'Downtown Dubai - Burj Khalifa',
    tags: ['Luxury', 'Spa and Wellness'],
    rating: 4.5,
    score: 8.8,
    roomType: 'King Bed With Breakfast',
    features: ['Non-Refundable', 'Breakfast included'],
    image: 'assets/FakeImage/hotel1.svg' // Update with actual image path
  };
}
