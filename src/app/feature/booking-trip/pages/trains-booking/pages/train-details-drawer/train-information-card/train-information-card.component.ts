import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TrainOption, TrainTrip, TrainTripDetails } from '../../../services/models/train.model';

@Component({
  selector: 'app-train-information-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './train-information-card.component.html',
  styleUrl: './train-information-card.component.css'
})
export class TrainInformationCardComponent {
  /** Search list row — fallbacks when a segment field is missing. */
  train = input<TrainOption | null>(null);
  /** Single leg from GET /api/trains/:id (after normalize + flatten). */
  segment = input<TrainTrip | null>(null);
  /** Full details response — optional disclaimer/note from API (shown when showFooter). */
  tripDetails = input<TrainTripDetails | null>(null);
  showFooter = input(true);

  trainNumber = computed(() => {
    const n = this.segment()?.train_number;
    if (n) {
      return n;
    }
    const code = this.train()?.code;
    return code?.replace(/[^0-9]/g, '') || '-';
  });

  formattedDate = computed(() => {
    const value = this.segment()?.available_from;
    if (!value) {
      return '-';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '-';
    }
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  });

  readonly departureTime = computed(() =>
    this.segment()?.departure_time?.slice(0, 5) ?? this.train()?.departureTime ?? '-'
  );

  readonly arrivalTime = computed(() =>
    this.segment()?.arrival_time?.slice(0, 5) ?? this.train()?.arrivalTime ?? '-'
  );

  readonly operatorLogo = computed(
    () =>
      this.segment()?.operator?.logo_url ||
      this.train()?.image ||
      'assets/FakeImage/Trains.svg'
  );

  readonly operatorName = computed(
    () => this.segment()?.operator?.name ?? this.train()?.operator ?? 'train'
  );

  fromStationSubtitle = computed(() => {
    const s = this.segment()?.from_station;
    if (!s) return '-';
    return s.address || s.full_name || s.name || '-';
  });

  toStationSubtitle = computed(() => {
    const s = this.segment()?.to_station;
    if (!s) return '-';
    return s.address || s.full_name || s.name || '-';
  });
}
