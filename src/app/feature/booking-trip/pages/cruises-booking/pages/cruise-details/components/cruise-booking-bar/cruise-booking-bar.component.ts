import { Component, ChangeDetectionStrategy, input, output, inject, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Cruise } from '../../../../shared/models/cruise.model';
import { CruiseSearchStore } from '../../../../services';

@Component({
  selector: 'app-cruise-booking-bar',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cruise-booking-bar.component.html',
  styleUrl: './cruise-booking-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DatePipe],
})
export class CruiseBookingBarComponent {
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly datePipe = inject(DatePipe);

  cruise = input<Cruise | undefined>();
  bookNow = output<void>();

  readonly departureLabel = computed(() => {
    const dateStr = this.searchStore.departureDate();
    if (!dateStr) return '--';
    const parsed = new Date(dateStr);
    return this.datePipe.transform(parsed, 'dd MMM') ?? dateStr;
  });

  readonly travelerCount = computed(() => this.searchStore.travelerIds().length);

  readonly travelerLabel = computed(() => {
    const count = this.travelerCount();
    if (count === 0) return '--';
    return count === 1 ? '1 Traveler' : `${count} Travelers`;
  });

  onBookNow() {
    this.bookNow.emit();
  }
}
