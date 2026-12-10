import { Component, input, inject, AfterViewInit, OnDestroy, signal, effect } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import {
  ExcursionBookingStore,
  parseParticipants,
  toActivityDate,
  toHiTime,
} from '../../state/excursion-booking.store';
import { buildDiningTimeOptions, extraImageCount, parseWidgetDate, scrollToSectionId } from '../../utils/excursion.util';
// @ts-ignore - Leaflet types
import * as L from 'leaflet';
import { getStadiaTileUrl, STADIA_TILE_LAYER_OPTIONS } from 'src/app/shared/utils/stadia-maps.util';

export type {
  AdditionalInfoItem,
  DiningPackage,
  ExcursionDiningData,
  MenuCategory,
  MenuItem,
} from '../../data-access/models/excursion-dining-detail.model';
import type { ExcursionDiningData } from '../../data-access/models/excursion-dining-detail.model';

const DEFAULT_DINING: ExcursionDiningData = {
  title: 'Logs and Embers American Smokehouse Restaurant at the Beach',
  address: 'No.002: Club Vista Mare: Palm: Jumeirah, Dubai, Dubai 0000',
  rating: 4.5,
  reviewCount: 201,
  images: [
    'assets/FakeImage/hotel1.svg',
    'assets/FakeImage/hotel2.svg',
    'assets/FakeImage/hotel1.svg',
    'assets/FakeImage/hotel5.svg',
    ...Array(8).fill('assets/FakeImage/hotel2.svg'),
  ],
  diningPackages: [
    {
      id: 'excellence',
      title: 'Dinner-cruise Excellence',
      freeCancellationHighlight: 'Free Cancellation',
      freeCancellationRest: ' before 7:30 PM on Aug 9 (local time)',
      bullets: [
        'A better location: With Excellence menu, you will have priority on the seats next to the windows',
        'Bottle for two: If you choose the Excellence option, you will be able to choose between a bottle of Champagne or a bottle of wine.',
        'A special menu: It consists of the best that French gastronomy can offer, with a starter, main course and dessert of a high culinary standard',
      ],
      price: 1475,
      currency: 'SAR',
      taxLabel: 'Incl. Tax',
      participants: '2 Adult',
      bookNowLabel: 'BOOK NOW',
    },
    {
      id: 'prestige',
      title: 'Dinner-cruise Prestige',
      freeCancellationHighlight: 'Free Cancellation',
      freeCancellationRest: ' before 7:30 PM on Aug 9 (local time)',
      bullets: [
        'A better location: With Excellence menu, you will have priority on the seats next to the windows',
      ],
      price: 1162,
      currency: 'SAR',
      taxLabel: 'Incl. Tax',
      participants: '2 Adult',
      bookNowLabel: 'BOOK NOW',
    },
  ],
  overview: {
    tags: ['Viator', 'American', 'Palm Jumeirah'],
    headline: 'AMBIENT RESTAURANT WITH A VIEW',
    description:
      'Nested on the breathtaking shores of Palm Jumeirah, Logs and Embers offers an ambient dining experience with stunning views. Enjoy American smokehouse cuisine, barbecue, and burgers in a relaxed beachfront setting with indoor and terrace options.',
  },
  menuCategories: [
    {
      title: 'Bites & Appetizers',
      items: [
        { name: 'Steamed Edamame (VG)', price: 'SAR 54' },
        { name: 'Salty or Plain', price: 'SAR 42' },
        { name: 'Toasted with BBQ Spiced', price: 'SAR 64' },
        { name: 'Easy Nachos (D)', price: 'SAR 42' },
        { name: 'Pulled Beef Croquettes (D)', price: 'SAR 88' },
        { name: 'Smokehouse Fried Wings Your Way (D)', price: 'SAR 79' },
        { name: 'Smokey Mussels Pot (D, S, A)', price: 'SAR 96' },
        { name: 'BBQ Tacos (D)', price: 'SAR 91' },
        { name: 'Smoked Chicken (D)', price: 'SAR 79' },
        { name: 'Crispy Fried Salmon Tenders with Chipotle Ranch', price: 'SAR 91' },
      ],
    },
    {
      title: 'Between the Slices',
      items: [
        { name: 'Embers Club (D)', price: 'SAR 122' },
        { name: 'Quesadilla (Pulled Smoked Beef or Chicken) (D)', price: 'SAR 102' },
        { name: 'Open Face Burnt End Melt (D)', price: 'SAR 122' },
      ],
    },
  ],
  additionalInfo: [
    { label: 'Neighborhood', value: 'Palm Jumeirah' },
    { label: 'Cuisines', value: 'American, Barbecue, Burgers' },
    { label: 'Phone number', value: '04 584 1994' },
    {
      label: 'Hours of operation',
      value: 'Monday - Thursday, 11:00 am – 12:00 am\nFriday, 11:00 am – 1:00 am\nSaturday & Sunday, 10:00 am–1:00 am',
    },
    { label: 'Parking details', value: 'Private Lot' },
    { label: 'Parking details', value: 'Private Lot' },
    {
      label: 'Private party facilities',
      value: 'Amenities: Speakers & Sound system, Microphones, Screens, Custom Set menus.',
    },
    { label: 'Website', value: 'https://www.logsnembers.com/', isLink: true },
    { label: 'Website', value: 'https://www.logsnembers.com/', isLink: true },
  ],
  reviews: {
    rating: 4.1,
    verdict: 'Awesome',
    count: 16,
    items: [
      {
        user: 'Ahmed Raisi',
        userImg: 'assets/FakeImage/image copy.png',
        rating: 5,
        date: 'Sunday, 22 June 2025',
        comment:
          'Amazing atmosphere and food. The view from the terrace is stunning and the smokehouse options were excellent.',
      },
      {
        user: 'Sara M.',
        userImg: 'assets/FakeImage/image copy.png',
        rating: 4,
        date: 'Friday, 20 June 2025',
        comment: 'Great location and friendly staff. Would recommend for a special evening out.',
      },
    ],
  },
  bookingWidget: {
    fromPrice: 437,
    currency: 'SAR',
    nonRefundable: true,
    defaultDate: '31-07-2025',
    defaultTime: '09:00 PM',
    defaultParticipants: '1 Adult',
    bookedCountToday: 32,
  },
  locationAddress: 'No.002: Club Vista Mare: Palm: Jumeirah, Dubai, Dubai 0000',
  mapCenter: [25.1124, 55.139],
  diningAreas: ['Beach', 'Indoor', 'Terrace'],
};

const DINING_MAP_CONTAINER_ID = 'excursion-dining-location-map';

@Component({
  selector: 'app-excursion-dining-content',
  standalone: true,
  imports: [TranslateModule, ReactiveFormsModule, CustomDatePickerComponent, SelectInputComponent],
  templateUrl: './excursion-dining-content.component.html',
  styleUrl: './excursion-dining-content.component.css',
})
export class ExcursionDiningContentComponent implements AfterViewInit, OnDestroy {
  private readonly location = inject(Location);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingStore = inject(ExcursionBookingStore);
  private readonly fb = inject(FormBuilder);
  private map: L.Map | null = null;

  readonly activeSection = signal<string>('overview');
  readonly minDate = new Date();
  readonly timeOptions: SelectOption[] = buildDiningTimeOptions();
  readonly bookingForm = this.fb.group({
    date: [null as Date | string | null],
    time: [''],
    participants: [''],
  });
  id = input<string | null>(null);
  diningData = input<ExcursionDiningData | null>(null, { alias: 'diningData' });

  get data(): ExcursionDiningData {
    return this.diningData() ?? DEFAULT_DINING;
  }

  get moreImagesCount(): number {
    return extraImageCount(this.data.images);
  }

  get booking(): ExcursionDiningData['bookingWidget'] {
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
          time: toHiTime(widget.defaultTime) ?? widget.defaultTime,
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
  openBooking(pkgId?: string): void {
    const excId = this.id();
    const packageId = Number(pkgId);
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
      time: toHiTime(value.time),
    });
  }

  scrollToSection(sectionId: string, event?: Event): void {
    scrollToSectionId(sectionId, event, (id) => this.activeSection.set(id));
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initMap(), 150);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(): void {
    if (!document.getElementById(DINING_MAP_CONTAINER_ID) || this.map) return;
    const center = this.data.mapCenter ?? [25.1124, 55.139];
    this.map = L.map(DINING_MAP_CONTAINER_ID, {
      zoomControl: true,
      attributionControl: true,
    }).setView(center, 15);
    L.tileLayer(getStadiaTileUrl('osm_bright'), STADIA_TILE_LAYER_OPTIONS).addTo(this.map);
    setTimeout(() => this.map?.invalidateSize(), 200);
  }
}
