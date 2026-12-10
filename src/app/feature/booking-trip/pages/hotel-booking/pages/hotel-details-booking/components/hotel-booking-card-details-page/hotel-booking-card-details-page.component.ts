import { Component, input, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { HotelDetailsFullResponse, RoomDetailsFullResponse } from '../../../../services';
import { ARIA_LABELS, DEFAULTS, HOTEL_BOOKING_TRANSLATION_KEYS, UI_CONFIG } from '../../constants/hotel-details-booking.constants';
import { DEFAULT_HOTEL_CARD_DATA, HotelCardData } from '../../models/hotel-details-booking.models';
import { RoutingUtil } from '../../../../../../utils/routing.util';


@Component({
  selector: 'app-hotel-booking-card-details-page',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-booking-card-details-page.component.html',
  styleUrl: './hotel-booking-card-details-page.component.css'
})
export class HotelBookingCardDetailsPageComponent {
  private readonly routingUtil = inject(RoutingUtil);

  hotelDetails = input<HotelDetailsFullResponse | null>(null);
  roomDetails = input<RoomDetailsFullResponse | null>(null);

  readonly translationKeys = HOTEL_BOOKING_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly hotelId = computed(() => {
    const hotel = this.hotelDetails()?.hotel;
    return hotel?.id ? String(hotel.id) : null;
  });

  readonly hotelData = computed<HotelCardData>(() => {
    const hotel = this.hotelDetails();
    const room = this.roomDetails();
    const h = hotel?.hotel;

    if (!h) {
      return DEFAULT_HOTEL_CARD_DATA;
    }

    const loc = h.location;
    const locationStr = this.buildLocationString(loc);
    const image = this.getHotelImage(h);
    const tags = this.buildTags(h.amenities);
    const { roomType, features } = this.buildRoomInfo(h, room);

    return {
      name: h.name,
      location: locationStr,
      tags,
      rating: h.starRating ?? 0,
      score: h.guestRating ?? 0,
      roomType,
      features,
      image,
      checkIn: h.checkInTime || '',
      checkOut: h.checkOutTime || '',
    };
  });

  readonly hasScore = computed<boolean>(() => {
    return this.hotelData().score > 0;
  });

  readonly hasTags = computed<boolean>(() => {
    return this.hotelData().tags.length > 0;
  });

  readonly hasFeatures = computed<boolean>(() => {
    return this.hotelData().features.length > 0;
  });

  trackByTag(index: number, tag: string): string {
    return `${tag}-${index}`;
  }

  trackByFeature(index: number, feature: string): string {
    return `${feature}-${index}`;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = DEFAULTS.HOTEL_IMAGE;
    }
  }

  private buildLocationString(loc: HotelDetailsFullResponse['hotel']['location'] | undefined): string {
    if (!loc) return DEFAULTS.PLACEHOLDER_TEXT;

    if (loc.displayAddress) {
      return loc.displayAddress;
    }

    const parts = [loc.address, loc.city, loc.country].filter(Boolean);
    if (parts.length > 0) {
      return parts.join(', ');
    }

    return loc.name ?? DEFAULTS.PLACEHOLDER_TEXT;
  }

  private getHotelImage(hotel: HotelDetailsFullResponse['hotel']): string {
    if (hotel.images?.length) {
      return hotel.images[0];
    }
    return hotel.thumbnail || DEFAULTS.HOTEL_IMAGE;
  }

  private buildTags(amenities: readonly string[] | undefined): ReadonlyArray<string> {
    if (!amenities || !Array.isArray(amenities)) {
      return [];
    }

    return amenities
      .slice(0, UI_CONFIG.TAGS_LIMIT)
      .map((a: string) => this.formatLabel(a));
  }

  private buildRoomInfo(
    hotel: HotelDetailsFullResponse['hotel'],
    room: RoomDetailsFullResponse | null,
  ): { roomType: string; features: ReadonlyArray<string> } {
    if (room?.room) {
      const pkg = room.pricing?.packages?.[0];
      const roomType = room.room.name;
      const features = [
        room.room.isRefundable ? 'Refundable' : 'Non-Refundable',
        ...(pkg?.includes || []).slice(0, UI_CONFIG.FEATURES_LIMIT),
      ];
      return { roomType, features };
    }

    const types = hotel.roomsSummary?.roomTypes || [];
    const roomType = types.length ? this.formatLabel(types[0]) : DEFAULTS.PLACEHOLDER_TEXT;
    const foodItems = (hotel.foodDining || []) as string[];
    const fromFood = foodItems.slice(0, UI_CONFIG.FOOD_ITEMS_LIMIT).map((x: string) => this.formatLabel(x));
    const features = [
      hotel.isRefundable ? 'Refundable' : 'Non-Refundable',
      ...fromFood,
    ].filter(Boolean);

    return { roomType, features };
  }

  private formatLabel(s: string): string {
    if (!s) return '';
    return s
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  navigateToHotelsList(event: Event): void {
    event.preventDefault();
    this.routingUtil.navigate('hotels/list');
  }

  navigateToHotelDetails(event: Event): void {
    event.preventDefault();
    const id = this.hotelId();
    if (id) {
      this.routingUtil.navigate(`hotels/details/${id}`);
    }
  }
}
