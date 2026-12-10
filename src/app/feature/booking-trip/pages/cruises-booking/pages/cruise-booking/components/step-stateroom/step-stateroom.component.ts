import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { CruiseBookingService } from '../../../../shared/services/cruise-booking.service';
import { resolveCruiseCheckoutInPolicy } from '../../../../shared/utils/cruise-complete-card.util';
import { resolveIsInPolicy } from '../../../../../../utils/travel-policy.util';
import { SelectedRoomCardComponent } from './components/selected-room-card/selected-room-card.component';
import { DeckOption, Room, StateroomSelectorComponent } from './components/stateroom-selector/stateroom-selector.component';
import {
  CruiseSearchStore,
  CruiseStateroomGridCell,
  CruiseStateroomsData,
  CruiseStateroomsService,
  resolveCruiseTravelerId,
} from '../../../../services';

@Component({
  selector: 'app-step-stateroom',
  standalone: true,
  imports: [CommonModule, TranslateModule, SelectedRoomCardComponent, StateroomSelectorComponent],
  templateUrl: './step-stateroom.component.html',
  styleUrl: './step-stateroom.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepStateroomComponent implements OnInit {
  private readonly bookingService = inject(CruiseBookingService);
  private readonly stateroomsService = inject(CruiseStateroomsService);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly selectedRoom = signal<string | null>(null);
  readonly selectedRoomData = signal<Room | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly data = signal<CruiseStateroomsData | null>(null);
  readonly selectedDeckId = signal<string>('');

  readonly roomImages = [
    'assets/FakeImage/hotel1.svg',
    'assets/FakeImage/hotel2.svg',
    'assets/FakeImage/hotel3.svg',
  ];

  readonly decks = computed<DeckOption[]>(() =>
    (this.data()?.decks ?? []).map((d) => ({
      id: d.id,
      label: d.label,
      hasAvailableStaterooms: d.hasAvailableStaterooms,
    })),
  );

  readonly leftRooms = computed<Room[]>(() => this.splitRooms().left);
  readonly rightRooms = computed<Room[]>(() => this.splitRooms().right);

  readonly roomCategoryName = computed(
    () => this.data()?.category?.name ?? this.data()?.roomProduct.name ?? 'Interior',
  );

  readonly selectedDeckLabel = computed(() => {
    const deckId = Number(this.selectedDeckId() || this.data()?.selectedDeckId || 0);
    return this.data()?.decks?.find((d) => d.id === deckId)?.label ?? '';
  });

  readonly roomIsInPolicy = computed(() => {
    const checkout = resolveCruiseCheckoutInPolicy(this.bookingService.checkoutContext());
    if (checkout === true || checkout === false) {
      return checkout;
    }
    return resolveIsInPolicy(this.data()?.roomProduct) ?? true;
  });

  private get roomId(): number {
    return this.bookingService.selectedRoomProductId() ?? 0;
  }

  ngOnInit(): void {
    this.bookingService.setStep(3);
    this.load();
  }

  selectRoom(room: Room): void {
    if (room.status === 'booked') return;
    this.selectedRoom.set(room.number);
    this.selectedRoomData.set(room);
    if (room.id != null && room.id > 0) {
      this.bookingService.selectStateroom(room.id, room.number);
    }
  }

  onDeckChange(deckId: string): void {
    this.selectedDeckId.set(deckId);
    this.load(deckId);
  }

  private load(deckId?: string): void {
    const roomId = this.roomId;
    if (!roomId) {
      this.error.set('No room selected. Please choose a room category first.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());
    this.stateroomsService
      .getStaterooms(roomId, deckId, travelerId)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.data.set(response);
          const deckId =
            response.selectedDeckId > 0
              ? String(response.selectedDeckId)
              : String(
                  response.decks.find((d) => d.hasAvailableStaterooms !== false)?.id ??
                    response.decks[0]?.id ??
                    '',
                );
          if (deckId) {
            this.selectedDeckId.set(deckId);
          }
          this.applyDefaultStateroomSelection();
        },
        error: (err: { message?: string }) => {
          this.error.set(err?.message ?? 'Failed to load staterooms');
        },
      });
  }

  private splitRooms(): { left: Room[]; right: Room[] } {
    const cells = this.data()?.deckLayout?.cells ?? this.data()?.staterooms ?? [];
    const left: Room[] = [];
    const right: Room[] = [];

    cells.forEach((c) => {
      const room: Room = {
        id: c.id,
        number: c.stateroomNumber,
        status: this.mapLegendToStatus(c.legendCode),
      };
      if (c.position === 'port') {
        left.push(room);
      } else {
        right.push(room);
      }
    });

    return { left, right };
  }

  private mapLegendToStatus(code: string): Room['status'] {
    switch (code) {
      case 'booked':
        return 'booked';
      case 'aft':
        return 'after';
      case 'midship':
        return 'mid';
      case 'forward':
        return 'forward';
      default:
        return 'mid';
    }
  }

  private applyDefaultStateroomSelection(): void {
    const cells = this.getStateroomCells();
    const currentNumber = this.selectedRoom();

    if (currentNumber) {
      const stillValid = cells.some(
        (c) => c.stateroomNumber === currentNumber && this.isCellSelectable(c),
      );
      if (stillValid) {
        return;
      }
    }

    const existingId = this.bookingService.selectedStateroomId();
    if (existingId) {
      const existing = cells.find((c) => c.id === existingId);
      if (existing && this.isCellSelectable(existing)) {
        this.selectRoom(this.cellToRoom(existing));
        return;
      }
    }

    const first = cells.find((c) => this.isCellSelectable(c));
    if (first) {
      this.selectRoom(this.cellToRoom(first));
      return;
    }

    this.selectedRoom.set(null);
    this.selectedRoomData.set(null);
  }

  private getStateroomCells(): CruiseStateroomGridCell[] {
    return this.data()?.deckLayout?.cells ?? this.data()?.staterooms ?? [];
  }

  private isCellSelectable(cell: CruiseStateroomGridCell): boolean {
    return (
      cell.id > 0 &&
      !!cell.stateroomNumber &&
      cell.legendCode !== 'booked' &&
      cell.status !== 'booked'
    );
  }

  private cellToRoom(cell: CruiseStateroomGridCell): Room {
    return {
      id: cell.id,
      number: cell.stateroomNumber,
      status: this.mapLegendToStatus(cell.legendCode),
    };
  }
}
