import { Component, input, inject, AfterViewInit, OnDestroy, signal, effect } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { ExcursionTravelerPickerComponent } from '../excursion-traveler-picker/excursion-traveler-picker.component';
import {
  ExcursionBookingStore,
  parseParticipants,
  toActivityDate,
} from '../../state/excursion-booking.store';
import { extraImageCount, parseWidgetDate, scrollToSectionId } from '../../utils/excursion.util';
// @ts-ignore - Leaflet types
import * as L from 'leaflet';
import { getStadiaTileUrl, STADIA_TILE_LAYER_OPTIONS } from 'src/app/shared/utils/stadia-maps.util';

export type {
  ActivityOption,
  ExcursionActivityData,
  MapMarker,
} from '../../data-access/models/excursion-activity-detail.model';
import type {
  ActivityOption,
  ExcursionActivityData,
} from '../../data-access/models/excursion-activity-detail.model';

const DEFAULT_ACTIVITY: ExcursionActivityData = {
  title: 'Riyadh: Edge of the World with 4x4 vehicles, sunset Dinner and stargazing',
  location: 'Oasis Metro Station Parking Area, King Salman, Al Raed, Riyadh 12354, Saudi Arabia',
  duration: '6-7 hours',
  rating: 4.5,
  reviewCount: 105,
  images: [
    'assets/FakeImage/image-5.png',
    'assets/FakeImage/image-3.png',
    'assets/FakeImage/image-4.png',
    'assets/FakeImage/hotel5.svg',
    ...Array(8).fill('assets/FakeImage/hotel2.svg'),
  ],
  tags: ['Viator', 'Adventure', 'Desert Safari'],
  activityOptions: [
    {
      id: 'group-sunset',
      title: 'Group Sunset Tour with Dinner, Stargazing, and Meeting Point',
      description: 'Enjoy the off roading, sunset view, stargazing and dinner at the edge of the world with our 4X4 vehicle',
      duration: '7 hours',
      guideLanguage: 'English',
      meetingAddress: 'Meet at 4756 7526 King Abdullah Rd, Al Raed, Riyadh 12371, Saudi Arabia',
      bullets: [
        'Starting time 3:10 PM',
        'Cancel before 3:10 PM on July 29 for a full refund',
      ],
      price: 197,
      currency: 'SAR',
      taxLabel: 'Incl. Tax',
      participants: '1 Adult',
      bookNowLabel: 'BOOK NOW',
    },
    {
      id: 'private-sunset',
      title: 'Private Sunset Tour with Pickup',
      description: 'Enjoy a private 4x4 vehicle that can accommodate up to 6 people, with pickup and drop-off from your hotel.',
      duration: '6 hours',
      guideLanguage: 'English',
      meetingAddress: 'Meet at 4756 7526 King Abdullah Rd, Al Raed, Riyadh 12371, Saudi Arabia',
      bullets: [
        'Opening/operating hours: Wednesday, July 30, 2025, 2:30 PM - 2:40 PM',
        'Cancel before 3:10 PM on July 29 for a full refund',
      ],
      price: 1533,
      currency: 'SAR',
      taxLabel: 'Incl. Tax',
      participants: '1 Adult',
      bookNowLabel: 'BOOK NOW',
    },
  ],
  description:
    'Discover the dramatic cliffs of the Edge of the World on a day trip from Riyadh. Travel by 4x4 vehicle, enjoy a guided hike to the top for stunning views, optionally visit a bat cave, then enjoy a sunset dinner and stargazing in a scenic location.',
  highlights: [
    'Experience the Edge of the World cliffs on a tour from Riyadh',
    'Skip self-drive and enjoy comfortable return transport with a driver-guide',
    'Guided hike to top for stunning views, plus optional bat cave visit',
    'Enjoy a sunset dinner and stargazing in a scenic location',
  ],
  included: ['Guided tour', 'Transportation', 'SUV vehicles', 'Dinner (if option selected)'],
  excluded: ['Lunch', 'Dinner (available for an extra 20 Euro)'],
  itinerarySteps: [
    { title: 'Starting/pickup location', detail: 'Depends on the selected option' },
    { title: 'Jeep / SUV', detail: '(2 hours)' },
    { title: 'Edge of the World', detail: 'Visit, Guided tour, Walk, Hiking, Sunset (1.5 hours)' },
    { title: 'Jeep / SUV', detail: '40 minutes' },
    { title: 'Riyadh Province', detail: 'Dinner, Camp activities (1 hour) Optional, Extra fee' },
    { title: 'Jeep / SUV', detail: '(70 minutes)' },
    { title: '2 drop-off locations', detail: 'King Salman Oasis Metro Station, Riyadh Re-center' },
  ],
  mapCenter: [24.7136, 46.6753],
  mapMarkers: [
    { lat: 24.7136, lng: 46.6753, type: 'start' },
    { lat: 24.85, lng: 46.5, type: 'end' },
  ],
  meetingPoint: 'Riyadh Hiking, Oasis Metro Station Parking Area, King Salman, Al Raed, Riyadh 12354, Saudi Arabia',
  endPoint: 'EXCURSION_DETAIL.ENDS_AT_MEETING_POINT',
  meetingNote:
    'Please note that the meeting point at 3PM and we will start to move at 3:15pm, during the weekdays the traffic will be very bad so please be aware of getting there earlier so we can leave earlier.',
  additionalInfo: [
    'Confirmation will be received at time of booking',
    'Most travelers can participate',
    'Not wheelchair accessible',
    'This tour/activity will have a maximum of 50 travelers',
  ],
  supplierName: 'Riyadh Hiking',
  supplierLink: '#',
  bookingWidget: {
    fromPrice: 196,
    currency: 'SAR',
    nonRefundable: true,
    defaultDate: '31-07-2025',
    defaultTime: '09:00 PM',
    defaultParticipants: '1 Adult',
  },
  reviews: {
    rating: 4.5,
    verdict: 'Awesome',
    count: 105,
    items: [
      {
        user: 'Ahmed Raisi',
        userImg: 'assets/FakeImage/image copy.png',
        rating: 5,
        date: 'Sunday, 22 June 2025',
        comment: 'Amazing experience! The Edge of the World was breathtaking and the sunset dinner was perfect.',
      },
      {
        user: 'Sara M.',
        userImg: 'assets/FakeImage/image copy.png',
        rating: 5,
        date: 'Friday, 20 June 2025',
        comment: 'Well organized tour with a great guide. Highly recommend for anyone visiting Riyadh.',
      },
    ],
  },
};

const MAP_CONTAINER_ID = 'excursion-itinerary-map';


@Component({
  selector: 'app-excursion-activity-content',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    CustomDatePickerComponent,
    ExcursionTravelerPickerComponent,
  ],
  templateUrl: './excursion-activity-content.component.html',
  styleUrl: './excursion-activity-content.component.css',
})
export class ExcursionActivityContentComponent implements AfterViewInit, OnDestroy {
  private readonly location = inject(Location);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly fb = inject(FormBuilder);
  private readonly bookingStore = inject(ExcursionBookingStore);
  private map: L.Map | null = null;
  private markers: L.Marker[] = [];

  /** Currently active section for tab highlight */
  readonly activeSection = signal<string>('overview');
  readonly minDate = new Date();

  readonly bookingForm = this.fb.group({
    date: [null as Date | string | null],
    time: [''],
    participants: [''],
  });

  /** Excursion id from route (optional, for future API) */
  id = input<string | null>(null);

  /** Activity data; defaults to mock when not provided */
  activity = input<ExcursionActivityData | null>(null, { alias: 'activityData' });

  get data(): ExcursionActivityData {
    return this.activity() ?? DEFAULT_ACTIVITY;
  }

  get moreImagesCount(): number {
    return extraImageCount(this.data.images);
  }

  get activityOptionsList(): ActivityOption[] {
    return this.data.activityOptions ?? [];
  }

  get booking(): ExcursionActivityData['bookingWidget'] {
    return this.data.bookingWidget ?? undefined;
  }

  constructor() {
    effect(() => {
      const widget = this.booking;
      if (!widget) {
        return;
      }
      this.bookingForm.patchValue(
        {
          date: parseWidgetDate(widget.defaultDate),
          time: widget.defaultTime,
          participants: widget.defaultParticipants,
        },
        { emitEvent: false },
      );
    });
  }

  goBack(): void {
    this.location.back();
  }

  /** Navigate to excursion booking flow (trip details → complete → review/payment) */
  openBooking(optionId?: string): void {
    const excId = this.id();
    const packageId = Number(optionId);
    if (!excId || !packageId) {
      return;
    }
    this.syncContextFromForm();
    this.bookingStore.selectPackage(packageId);
    this.routingUtil.navigate(`excursions/details-booking/${excId}`);
  }

  checkAvailability(): void {
    this.syncContextFromForm();
    this.bookingStore.loadAvailability();
  }

  private syncContextFromForm(): void {
    const value = this.bookingForm.getRawValue();
    const participants = parseParticipants(value.participants);
    this.bookingStore.updateContext({
      activityDate: toActivityDate(value.date),
      adults: participants.adults,
      children: participants.children,
      infants: participants.infants,
    });
  }

  navigateToImages(): void {}

  /** Scroll to section and set active tab */
  scrollToSection(sectionId: string, event?: Event): void {
    scrollToSectionId(sectionId, event, (id) => this.activeSection.set(id));
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initMap(), 150);
  }

  ngOnDestroy(): void {
    this.markers.forEach((m) => m.remove());
    this.markers = [];
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(): void {
    if (!document.getElementById(MAP_CONTAINER_ID) || this.map) return;
    const d = this.data;
    const center = d.mapCenter ?? [24.7136, 46.6753];
    const markers = d.mapMarkers ?? [{ lat: center[0], lng: center[1], type: 'start' }];

    this.map = L.map(MAP_CONTAINER_ID, {
      zoomControl: true,
      attributionControl: true,
    }).setView(center, 11);

    L.tileLayer(getStadiaTileUrl('osm_bright'), STADIA_TILE_LAYER_OPTIONS).addTo(this.map);

    markers.forEach((m) => {
      const icon = L.divIcon({
        className: 'excursion-marker',
        html: `<span class="marker-dot marker-${m.type ?? 'start'}"></span>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      const marker = L.marker([m.lat, m.lng], { icon }).addTo(this.map!);
      this.markers.push(marker);
    });

    if (markers.length > 1 && this.map) {
      const group = L.featureGroup(this.markers);
      this.map.fitBounds(group.getBounds().pad(0.15));
    }
    setTimeout(() => this.map?.invalidateSize(), 200);
  }
}
