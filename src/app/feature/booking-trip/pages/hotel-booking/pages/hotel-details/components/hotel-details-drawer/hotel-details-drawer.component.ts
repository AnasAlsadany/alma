import { 
  Component, 
  input, 
  output, 
  signal, 
  effect, 
  computed,
  CUSTOM_ELEMENTS_SCHEMA, 
  inject, 
  DestroyRef, 
  OnInit 
} from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of } from 'rxjs';

import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { HotelDetailsService } from '../../../../services/api/hotel-details.service';
import { RoomDetailsFullResponse } from '../../../../services/models/hotel-details.models';
import { HotelBookingStateService } from '../../../../services/state/hotel-booking-state.service';
import { HotelSearchStore } from '../../../../services/state/hotel-search.store';

import { 
  HotelRoom, 
  RoomDetailsView, 
  RoomAmenitiesView,
  DEFAULT_ROOM_DETAILS,
  EMPTY_ROOM_AMENITIES,
} from '../../models/hotel-details-view.models';

import { 
  HOTEL_DETAILS_TRANSLATION_KEYS, 
  ARIA_LABELS,
  UI_CONFIG,
  ROOM_VIEW_LABELS,
  BATHROOM_TYPE_LABELS,
  BED_TYPE_LABELS,
  DEFAULTS,
} from '../../constants/hotel-details.constants';

@Component({
  selector: 'app-hotel-details-drawer',
  standalone: true,
  imports: [CommonModule, DrawerComponent, TranslateModule, TitleCasePipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './hotel-details-drawer.component.html',
  styleUrl: './hotel-details-drawer.component.css'
})
export class HotelDetailsDrawerComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly hotelDetailsService = inject(HotelDetailsService);
  private readonly hotelBookingStateService = inject(HotelBookingStateService);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly destroyRef = inject(DestroyRef);

  visible = input.required<boolean>();
  room = input.required<HotelRoom>();
  visibleChange = output<boolean>();

  readonly internalVisible = signal<boolean>(false);
  readonly loading = signal<boolean>(false);
  readonly roomDetailsData = signal<RoomDetailsFullResponse | null>(null);
  readonly roomDetails = signal<RoomDetailsView>(DEFAULT_ROOM_DETAILS);
  readonly roomImages = signal<ReadonlyArray<string>>([]);
  readonly amenities = signal<RoomAmenitiesView>(EMPTY_ROOM_AMENITIES);

  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;
  readonly drawerWidth = UI_CONFIG.DRAWER_WIDTH;

  constructor() {
    effect(() => {
      const newValue = this.visible();
      this.internalVisible.set(newValue);
      
      if (newValue && !this.roomDetailsData()) {
        this.loadRoomDetails();
      }
    });
  }

  ngOnInit(): void {
    const roomData = this.room();
    if (roomData) {
      this.updateRoomDetailsFromInput(roomData);
    }
  }

  readonly hasAmenities = computed<boolean>(() => {
    const amen = this.amenities();
    return (
      amen.basicFacilities.length > 0 ||
      amen.generalServices.length > 0 ||
      amen.foodAndDrinks.length > 0 ||
      amen.transferServices.length > 0
    );
  });

  readonly roomName = computed<string>(() => {
    return this.room()?.name || '';
  });

  onDrawerVisibleChange(value: boolean): void {
    this.internalVisible.set(value);
    this.visibleChange.emit(value);
  }

  trackByImage(index: number): number {
    return index;
  }

  trackByAmenity(index: number, item: string): string {
    return `${item}-${index}`;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = DEFAULTS.IMAGES.ROOM;
    }
  }

  private loadRoomDetails(): void {
    const hotelId = this.route.snapshot.params['id'];
    const roomData = this.room();
    const roomId = roomData?.id;

    if (!hotelId || !roomId) {
      this.updateRoomDetailsFromInput(roomData);
      return;
    }

    const state = this.hotelBookingStateService.getState();

    this.loading.set(true);

    const searchPayload = this.hotelSearchStore.buildDetailsRequestPayload({
      check_in_date: state?.checkInDate ?? '',
      check_out_date: state?.checkOutDate ?? '',
      adults: state?.adults,
      children: state?.children,
      rooms: state?.rooms,
    });

    this.hotelDetailsService
      .getRoomDetails({
        hotel_id: Number(hotelId),
        room_id: Number(roomId),
        ...searchPayload,
      })
      .pipe(
        catchError((err) => {
          console.error('Failed to load room details:', err);
          this.updateRoomDetailsFromInput(roomData);
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response: RoomDetailsFullResponse | null) => {
        if (response) {
          this.roomDetailsData.set(response);
          this.updateRoomDetailsFromApi(response);
        }
      });
  }

  private updateRoomDetailsFromApi(data: RoomDetailsFullResponse): void {
    const roomData = data.room;

    this.roomDetails.set({
      size: `${roomData.roomSize} sqm`,
      view: this.formatRoomView(roomData.roomView),
      bathroom: this.formatBathroom(roomData.bathroom),
      beds: this.formatBedType(roomData.bedType),
      description: roomData.description,
    });

    this.roomImages.set(
      roomData.images.length > 0 ? roomData.images : [roomData.mainImage]
    );

    this.amenities.set({
      basicFacilities: roomData.amenitiesCategorized.basicFacilities,
      generalServices: roomData.amenitiesCategorized.generalServices,
      foodAndDrinks: roomData.amenitiesCategorized.foodAndDrinks,
      transferServices: roomData.transferServices,
    });
  }

  private updateRoomDetailsFromInput(roomData: HotelRoom): void {
    if (!roomData) return;

    this.roomDetails.set({
      size: roomData.roomSize || DEFAULTS.ROOM_SIZE,
      view: DEFAULTS.ROOM_VIEW,
      bathroom: DEFAULTS.BATHROOM,
      beds: roomData.bedType || DEFAULTS.BED_TYPE,
      description: roomData.description || this.getDefaultDescription(),
    });

    this.roomImages.set([
      DEFAULTS.IMAGES.ROOM,
      DEFAULTS.IMAGES.HOTEL,
      'assets/FakeImage/hotel5.svg',
      DEFAULTS.IMAGES.ROOM,
    ]);
  }

  private formatRoomView(view: string): string {
    return ROOM_VIEW_LABELS[view] || this.titleCase(view.replace(/_/g, ' '));
  }

  private formatBathroom(bathroom: { type: string; amenities: string[] }): string {
    const type = BATHROOM_TYPE_LABELS[bathroom.type] || bathroom.type;
    const amenitiesPreview = bathroom.amenities.slice(0, 2).join(', ');
    return `${type} Bathroom${amenitiesPreview ? ` (${amenitiesPreview})` : ''}`;
  }

  private formatBedType(bedType: string): string {
    return BED_TYPE_LABELS[bedType] || bedType;
  }

  private titleCase(str: string): string {
    return str
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  private getDefaultDescription(): string {
    return 'Enjoy a spacious room featuring modern furnishings and a comfortable seating area. Ideal for travelers seeking comfort and style.';
  }
}
