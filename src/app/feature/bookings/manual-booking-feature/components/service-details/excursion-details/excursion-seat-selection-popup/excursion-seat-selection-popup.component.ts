import {
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import type { OfflineLookupItem } from '../../../../services/models/offline-bookings.model';
import {
  buildExcursionCinemaRows,
  formatSeatSelectionLabel,
  formatSeatType,
  type ExcursionSeatCell,
} from '../../../../utils/offline-excursion-seat-map.util';

@Component({
  selector: 'app-excursion-seat-selection-popup',
  standalone: true,
  imports: [TranslateModule, DialogComponent, CustomBtnComponent],
  templateUrl: './excursion-seat-selection-popup.component.html',
  styleUrl: './excursion-seat-selection-popup.component.css',
})
export class ExcursionSeatSelectionPopupComponent {
  readonly open = input(false);
  readonly seats = input<OfflineLookupItem[]>([]);
  readonly selectedSeatIds = input<number[]>([]);
  readonly maxSelectableSeats = input<number | undefined>(undefined);

  readonly closePopup = output<void>();
  readonly confirm = output<number[]>();

  readonly draftSeatIds = signal<number[]>([]);
  private wasOpen = false;

  readonly seatRows = computed(() => buildExcursionCinemaRows(this.seats()));

  readonly selectedLabels = computed(() => {
    const byId = new Map<number, ExcursionSeatCell>();
    for (const row of this.seatRows()) {
      for (const seat of row.seats) {
        byId.set(seat.id, seat);
      }
    }
    return this.draftSeatIds().map((id) => {
      const seat = byId.get(id);
      return seat ? formatSeatSelectionLabel(seat) : String(id);
    });
  });

  constructor() {
    effect(() => {
      const isOpen = this.open();
      if (isOpen && !this.wasOpen) {
        this.draftSeatIds.set([...this.selectedSeatIds()]);
      }
      this.wasOpen = isOpen;
    });
  }

  isSelected(seatId: number): boolean {
    return this.draftSeatIds().includes(seatId);
  }

  seatTitle(seat: ExcursionSeatCell): string {
    const parts = [seat.label];
    if (seat.seatType) {
      parts.push(formatSeatType(seat.seatType));
    }
    if (seat.price != null) {
      parts.push(`${seat.currency} ${seat.price}`);
    }
    return parts.join(' · ');
  }

  seatTypeLabel(seatType: string): string {
    return formatSeatType(seatType);
  }

  toggleSeat(seat: ExcursionSeatCell): void {
    if (seat.booked) {
      return;
    }

    const current = [...this.draftSeatIds()];
    const index = current.indexOf(seat.id);
    if (index > -1) {
      current.splice(index, 1);
      this.draftSeatIds.set(current);
      return;
    }

    const max = this.maxSelectableSeats();
    if (max != null && max > 0 && current.length >= max) {
      if (max === 1) {
        this.draftSeatIds.set([seat.id]);
      }
      return;
    }

    current.push(seat.id);
    this.draftSeatIds.set(current);
  }

  onClose(): void {
    this.closePopup.emit();
  }

  onConfirm(): void {
    this.confirm.emit([...this.draftSeatIds()]);
    this.closePopup.emit();
  }
}
