import { Component } from '@angular/core';
import {
  HomeListingComponent,

  TrendingDestinationsComponent,
} from './components/hotels';
import {
  MobileAppBannerComponent,
  AboutSectionComponent,
  TravelOptionsComponent,
} from 'booking-trip-shared/components';

import { TopReasonSectionComponent, BestDealSectionComponent, DealsBannerSectionComponent } from './components/flights';
@Component({
  selector: 'app-booking-home',
  standalone: true,
  imports: [
    HomeListingComponent,
    TrendingDestinationsComponent,
    MobileAppBannerComponent,
    AboutSectionComponent,
    TravelOptionsComponent,
    TopReasonSectionComponent,
    BestDealSectionComponent,
    DealsBannerSectionComponent
  ],
  templateUrl: './booking-home.component.html',
  styleUrl: './booking-home.component.css',
})
export class BookingHomeComponent {}
