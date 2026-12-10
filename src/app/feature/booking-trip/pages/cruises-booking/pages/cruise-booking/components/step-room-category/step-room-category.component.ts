import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { CruiseBookingService } from '../../../../shared/services/cruise-booking.service';
import { CruisesCardListComponent, Hotel } from 'src/app/feature/booking-trip/pages/cruises-booking/shared/components/cruises-card-list/cruises-card-list.component';
import { RoomDetail, RoomDetailsDrawerComponent } from './components/room-details-drawer/room-details-drawer.component';
import { DrawerComponent } from '../../../../../../shared/ui/drawer/drawer.component';
import {
  CruiseItineraryRoomsData, CruiseRoomCategoryTab, CruiseRoomCategoryType, CruiseRoomItem, CruiseRoomsService, CruiseSearchStore, resolveCruiseTravelerId,
} from '../../../../services';

@Component({
  selector: 'app-step-room-category',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    CruisesCardListComponent,
    RoomDetailsDrawerComponent,
    DrawerComponent,
  ],
  templateUrl: './step-room-category.component.html',
  styleUrl: './step-room-category.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepRoomCategoryComponent implements OnInit {
  private readonly bookingService = inject(CruiseBookingService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly roomsService = inject(CruiseRoomsService);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly selectedRoomDetails = signal<RoomDetail | null>(null);
  readonly openDrawer = signal(false);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly roomsData = signal<CruiseItineraryRoomsData | null>(null);
  readonly selectedCategoryType = signal<CruiseRoomCategoryType>('interior');
  readonly selectedCategoryId = signal(1);
  readonly showOtherOptions = signal(true);

  readonly staticRoomImages = [
    'assets/FakeImage/hotel1.svg',
    'assets/FakeImage/hotel2.svg',
    'assets/FakeImage/hotel3.svg',
    'assets/FakeImage/hotel1.svg',
    'assets/FakeImage/hotel2.svg',
  ];

  readonly itineraryId = computed(() => {
    const raw = this.route.parent?.snapshot.paramMap.get('id');
    return Number(raw) || 0;
  });

  readonly categoryTabs = computed<CruiseRoomCategoryTab[]>(
    () => this.roomsData()?.categoryTabs ?? [],
  );

  readonly mainCategories = computed<Hotel[]>(() => {
    const tabs = this.categoryTabs();
    if (!tabs.length) return [];

    return tabs.map((tab, index) => ({
      id: index + 1,
      name: tab.label,
      location: '',
      image: this.staticRoomImages[index % this.staticRoomImages.length],
      images: this.staticRoomImages,
      tags: [],
      features: [],
      price: tab.startsFrom,
      starRating: '',
      userRating: '',
      refandable: tab.isTaxIncluded,
    }));
  });

  readonly recommendedHotels = computed<Hotel[]>(() => {
    const rec = this.roomsData()?.recommended?.[0];
    if (!rec) return [];
    return [this.mapRoomToHotel(rec, rec.id, { fallbackIndex: 1 })];
  });

  readonly roomHotels = computed<Hotel[]>(() => {
    const rooms = this.roomsData()?.rooms ?? [];
    return rooms.map((room, index) =>
      this.mapRoomToHotel(room, room.id, { fallbackIndex: index }),
    );
  });

  constructor() {
    effect(() => {
      document.body.style.overflow = this.openDrawer() ? 'hidden' : '';
    });
  }

  ngOnInit(): void {
    this.bookingService.setStep(2);
    const id = this.itineraryId();
    if (id) {
      this.loadRooms(this.selectedCategoryType());
    }
  }

  onCategorySelect(id: number): void {
    this.selectedCategoryId.set(id);
    const tab = this.categoryTabs()[id - 1];
    const nextType = tab?.categoryType ?? 'interior';
    this.selectedCategoryType.set(nextType);
    this.loadRooms(nextType);
  }

  selectCategory(id: number): void {
    const room = this.findRoomByHotelId(id);
    if (!room) return;
    this.bookingService.selectRoomProduct(room.id);
    this.bookingService.setStep(3);
    this.router.navigate(['../stateroom'], { relativeTo: this.route });
  }

  openRoomDetails(id: number): void {
    const hotel = this.findHotelById(id);
    if (!hotel) return;

    const roomDetail: RoomDetail = {
      id: hotel.id,
      title: hotel.name,
      price: hotel.price,
      images: hotel.images || [hotel.image],
      description:
        'Experience luxury and comfort in our meticulously designed staterooms. Featuring modern amenities, plush bedding, and stunning views, this room is your perfect sanctuary at sea.',
      amenities: hotel.features || [],
      size: 'Stateroom: 156 sq. ft.',
      occupancy: 'Up to 2 Guests',
      beds: 'Royal King Bed',
      bathrooms: 'Shower with bench',
      features: [
        '24-hour room service',
        'Daily housekeeping',
        'Interactive TV system',
        'Safe for valuables',
        'Hair dryer',
      ],
    };

    this.selectedRoomDetails.set(roomDetail);
    this.openDrawer.set(true);
  }

  closeRoomDetails(): void {
    this.selectedRoomDetails.set(null);
    this.openDrawer.set(false);
  }

  bookFromDrawer(): void {
    const room = this.selectedRoomDetails();
    if (room) {
      this.closeRoomDetails();
      this.selectCategory(room.id);
    }
  }

  toggleOtherOptions(): void {
    this.showOtherOptions.update((v) => !v);
  }

  private findRoomByHotelId(hotelId: number): CruiseRoomItem | undefined {
    const rec = this.roomsData()?.recommended ?? [];
    const rooms = this.roomsData()?.rooms ?? [];
    return rec.find((r) => r.id === hotelId) ?? rooms.find((r) => r.id === hotelId);
  }

  private findHotelById(hotelId: number): Hotel | undefined {
    return (
      this.recommendedHotels().find((r) => r.id === hotelId) ??
      this.roomHotels().find((r) => r.id === hotelId)
    );
  }

  private loadRooms(categoryType: CruiseRoomCategoryType): void {
    const itineraryId = this.itineraryId();
    if (!itineraryId) return;

    this.loading.set(true);
    this.error.set(null);

    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());
    this.roomsService
      .getRooms(itineraryId, categoryType, travelerId)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => {
          this.roomsData.set(data);
          this.selectedCategoryType.set(data.selectedCategoryType);

          const tabs = data.categoryTabs;
          const idx = Math.max(
            0,
            tabs.findIndex((t) => t.categoryType === data.selectedCategoryType),
          );
          this.selectedCategoryId.set(idx + 1);
        },
        error: (err: { message?: string }) => {
          this.error.set(err?.message ?? 'Failed to load rooms');
        },
      });
  }

  private mapRoomToHotel(
    room: CruiseRoomItem,
    id: number,
    opts?: { forceId?: number; fallbackIndex?: number },
  ): Hotel {
    const images = this.staticRoomImages;
    const imgIndex = (opts?.fallbackIndex ?? 0) % images.length;
    const image = images[imgIndex];

    return {
      id: opts?.forceId ?? id,
      name: room.name,
      location: '',
      image,
      images,
      tags: [],
      features: room.amenities,
      price: room.price.amount,
      starRating: room.rating != null ? String(room.rating) : '',
      userRating: '8.8',
      refandable: room.price.isTaxIncluded,
    };
  }
}
