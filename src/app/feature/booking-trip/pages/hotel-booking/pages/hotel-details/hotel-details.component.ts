import { Component, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import {
  HotelHeaderComponent,
  HotelNavTabsComponent,
  HotelOverviewSectionComponent,
  HotelAmenitiesSectionComponent,
  HotelRoomsSectionComponent,
  HotelLocationMapComponent,
  HotelReviewsSectionComponent,
  HotelSimilarPropertiesComponent
} from '.';
import { HOTEL_BOOKING_MOCK } from '../../hotel-booking.mock';

@Component({
  selector: 'app-hotel-details',
  standalone: true,
  imports: [
    TranslateModule,
    HotelHeaderComponent,
    HotelNavTabsComponent,
    HotelOverviewSectionComponent,
    HotelAmenitiesSectionComponent,
    HotelRoomsSectionComponent,
    HotelLocationMapComponent,
    HotelReviewsSectionComponent,
    HotelSimilarPropertiesComponent
  ],
  templateUrl: './hotel-details.component.html',
  styleUrl: './hotel-details.component.css'
})
export class HotelDetailsComponent {
  // --- State Signals (Readonly as they are currently static) ---

  readonly hotel = signal<HotelDetails>(
    HOTEL_BOOKING_MOCK.hotelDetails as unknown as HotelDetails
  );

  readonly overviewStats = signal<OverviewStat[]>(
    HOTEL_BOOKING_MOCK.overviewStats as unknown as OverviewStat[]
  );

  readonly amenities = signal<HotelAmenities>(
    HOTEL_BOOKING_MOCK.amenities as unknown as HotelAmenities
  );

  readonly rooms = signal<HotelRoom[]>(
    HOTEL_BOOKING_MOCK.rooms as unknown as HotelRoom[]
  );

  readonly reviews = signal<HotelReviews>(
    HOTEL_BOOKING_MOCK.reviews as unknown as HotelReviews
  );

  readonly similarProperties = signal<SimilarProperty[]>(
    HOTEL_BOOKING_MOCK.similarProperties as unknown as SimilarProperty[]
  );
}

// --- Type Definitions ---

interface HotelDetails {
  name: string;
  location: string;
  rating: number;
  reviewCount: number;
  images: string[];
  description: string;
}

interface OverviewStat {
  label: string;
  subLabel?: string;
  icon: string;
  isRating?: boolean;
  isImage?: boolean;
}

interface HotelAmenities {
  popular: string[];
  basic: string[];
  general: string[];
  transfer: string[];
  food: string[];
}

interface RoomOption {
  name: string;
  refundable: boolean;
  inclusions: string[];
  price: number;
  currency: string;
  taxIncluded: boolean;
}

interface HotelRoom {
  id: number;
  name: string;
  image: string;
  features: string[];
  options: RoomOption[];
}

interface ReviewItem {
  user: string;
  userImg: string;
  rating: number;
  date: string;
  comment: string;
}

interface HotelReviews {
  rating: number;
  count: number;
  verdict: string;
  items: ReviewItem[];
}

interface SimilarProperty {
  id: number;
  name: string;
  location: string;
  image: string;
  rating: number;
  userRating: number;
  price: number;
}

