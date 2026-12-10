import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output, signal } from '@angular/core';

export type SeatStatus = 'booked' | 'free' | 'price1' | 'price2' | 'exit' | 'nonReclining';

export interface SeatInfo {
  row: number;
  col: string;
  status: SeatStatus;
  priceLabel?: string;
}

@Component({
  selector: 'app-seat-map',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './seat-map.component.html',
  styleUrls: ['./seat-map.component.css'],
})
export class SeatMapComponent {
  from = input<string>('JED');
  to = input<string>('DXB');
  rows = input<number>(10);
  cols = input<number>(6);
  aisleIndex = input<number>(3);
  seatData = input<Record<string, SeatStatus>>({});
  initialSelectedSeats = input<string[]>([]);
  maxSelectableSeats = input<number | undefined>(undefined);

  seatChanged = output<string[]>();

  selectedSeats = signal<string[]>([]);
  private lastSyncedInitialKey = '';

  colLetters = computed(() => {
    const letters = [];
    for (let i = 0; i < this.cols(); i++) {
      letters.push(String.fromCharCode(65 + i));
    }
    return letters;
  });

  rowArray = computed(() => Array.from({ length: this.rows() }, (_, i) => i + 1));

  constructor() {
    effect(() => {
      const initial = this.initialSelectedSeats();
      const syncKey = [...initial].sort().join('|');
      if (syncKey === this.lastSyncedInitialKey) {
        return;
      }
      this.selectedSeats.set([...initial]);
      this.lastSyncedInitialKey = syncKey;
    });
  }

  toggleSeat(row: number, col: string): void {
    const id = `${row}${col}`;
    const status = this.getSeatStatus(row, col);

    if (status === 'booked') {
      return;
    }

    const current = [...this.selectedSeats()];
    const exist = current.indexOf(id);

    if (exist > -1) {
      current.splice(exist, 1);
    } else {
      const max = this.maxSelectableSeats();
      if (max != null && max <= 0) {
        return;
      }
      if (max != null && current.length >= max) {
        if (max === 1) {
          current.length = 0;
          current.push(id);
        } else {
          return;
        }
      } else {
        current.push(id);
      }
    }

    this.selectedSeats.set(current);
    this.lastSyncedInitialKey = [...current].sort().join('|');
    this.seatChanged.emit(current);
  }

  getSeatStatus(row: number, col: string): SeatStatus {
    const id = `${row}${col}`;
    return this.seatData()[id] || 'free';
  }

  isSelected(row: number, col: string): boolean {
    return this.selectedSeats().includes(`${row}${col}`);
  }

  isExitRow(row: number): boolean {
    return [3, 8, 9].includes(row);
  }

  isNonReclining(row: number): boolean {
    return [3, 8].includes(row);
  }
}
