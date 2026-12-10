import {
  ChangeDetectionStrategy, Component, DestroyRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { filter } from 'rxjs';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';

export interface Room {
  id?: number;
  number: string;
  status: 'booked' | 'after' | 'mid' | 'forward';
}

export interface DeckOption {
  id: number;
  label: string;
  hasAvailableStaterooms?: boolean;
}

@Component({
  selector: 'app-stateroom-selector',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SelectInputComponent],
  templateUrl: './stateroom-selector.component.html',
  styleUrl: './stateroom-selector.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StateroomSelectorComponent implements OnInit, OnChanges {
  @Input() leftRooms: Room[] = [];
  @Input() rightRooms: Room[] = [];
  @Input() selectedRoomId: string | null = null;
  @Input() selectedDeck = '';
  @Input() decks: DeckOption[] = [];

  @Output() roomSelect = new EventEmitter<Room>();
  @Output() deckChange = new EventEmitter<string>();

  private readonly destroyRef = inject(DestroyRef);

  readonly deckControl = new FormControl('');

  deckOptions: SelectOption[] = [];
  displayLeftRooms: Room[] = [];
  displayRightRooms: Room[] = [];

  ngOnInit(): void {
    this.syncDeckControl();
    this.rebuildDeckOptions();
    this.ensureDefaultDeck();
    this.processRooms();

    this.deckControl.valueChanges
      .pipe(
        filter((value): value is string => !!value),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => this.deckChange.emit(String(value)));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedDeck']) {
      this.syncDeckControl();
    }
    if (changes['decks']) {
      this.rebuildDeckOptions();
      this.ensureDefaultDeck();
    }
    if (changes['leftRooms'] || changes['rightRooms']) {
      this.processRooms();
    }
  }

  getRoomClass(room: Room): string {
    const classes = ['room-box'];

    if (this.selectedRoomId === room.number) {
      classes.push('room-selected');
    } else {
      switch (room.status) {
        case 'booked':
          classes.push('room-booked');
          break;
        case 'after':
          classes.push('room-after');
          break;
        case 'mid':
          classes.push('room-mid');
          break;
        case 'forward':
          classes.push('room-forward');
          break;
      }
    }

    return classes.join(' ');
  }

  onRoomClick(room: Room): void {
    if (room.status !== 'booked') {
      this.roomSelect.emit(room);
    }
  }

  private syncDeckControl(): void {
    const value = this.selectedDeck ? String(this.selectedDeck) : '';
    this.deckControl.setValue(value, { emitEvent: false });
  }

  private rebuildDeckOptions(): void {
    if (!this.decks.length) {
      this.deckOptions = [];
      return;
    }
    this.deckOptions = this.decks.map((d) => ({
      value: String(d.id),
      label: d.label,
      disabled: d.hasAvailableStaterooms === false,
    }));
  }

  private ensureDefaultDeck(): void {
    if (this.selectedDeck || this.deckControl.value || !this.decks.length) {
      return;
    }

    const preferred =
      this.decks.find((d) => d.hasAvailableStaterooms !== false) ?? this.decks[0];
    if (!preferred) {
      return;
    }

    this.deckControl.setValue(String(preferred.id));
  }

  private processRooms(): void {
    this.displayLeftRooms = [...this.leftRooms].sort((a, b) =>
      a.number.localeCompare(b.number),
    );
    this.displayRightRooms = [...this.rightRooms].sort((a, b) =>
      a.number.localeCompare(b.number),
    );
  }
}
