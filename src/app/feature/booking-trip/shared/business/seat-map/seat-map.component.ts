import { CommonModule } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';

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
  // Inputs as Signals
  from = input<string>('JED');
  to = input<string>('DXB');
  rows = input<number>(10);
  cols = input<number>(6);
  aisleIndex = input<number>(3); // 1-based index (after which column the aisle appears)
  seatData = input<Record<string, SeatStatus>>({}); // Key: "1A", Value: "status"

  // Outputs as Signals
  seatChanged = output<string[]>();

  // Internal State
  selectedSeats = signal<string[]>([]);

  // Computed Properties
  colLetters = computed(() => {
    const letters = [];
    for (let i = 0; i < this.cols(); i++) {
      letters.push(String.fromCharCode(65 + i));
    }
    return letters;
  });

  rowArray = computed(() => Array.from({ length: this.rows() }, (_, i) => i + 1));

  toggleSeat(row: number, col: string) {
    const id = `${row}${col}`;
    const status = this.getSeatStatus(row, col);

    if (status === 'booked') return;

    const list = [...this.selectedSeats()];
    const exist = list.indexOf(id);

    if (exist > -1) {
      list.splice(exist, 1);
    } else {
      list.push(id);
    }

    this.selectedSeats.set(list);
    this.seatChanged.emit(list);
  }

  getSeatStatus(row: number, col: string): SeatStatus {
    const id = `${row}${col}`;
    return this.seatData()[id] || 'free';
  }

  isSelected(row: number, col: string): boolean {
    return this.selectedSeats().includes(`${row}${col}`);
  }

  isExitRow(row: number): boolean {
    // These rows have the exit dot in the image
    return [3, 8, 9].includes(row);
  }

  isNonReclining(row: number): boolean {
    // These rows have the bottom tab in the image
    return [3, 8].includes(row);
  }
}
