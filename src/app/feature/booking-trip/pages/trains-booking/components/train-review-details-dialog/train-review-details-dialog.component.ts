import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, output, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { TrainOptionsService } from '../../services/api/train-options.service';
import { resolveTravelerCountryLabel } from '../../../../shared/utils/traveler-details.mapper.util';

@Component({
  selector: 'app-train-review-details-dialog',
  standalone: true,
  imports: [TranslateModule, CustomBtnComponent],
  templateUrl: './train-review-details-dialog.component.html',
  styleUrl: './train-review-details-dialog.component.css',
})
export class TrainReviewDetailsDialogComponent {
  private readonly trainOptionsService = inject(TrainOptionsService);

  travelerId = input<number | null>(null);
  travelerType = input<'user' | 'family_member'>('user');

  /** Raw `data` object from GET /api/travelers/details */
  readonly traveler = signal<Record<string, unknown> | null>(null);
  readonly isLoading = signal(false);
  readonly isLoaded = signal(false);
  readonly error = signal<string | null>(null);

  continue = output<void>();
  closeDialog = output<void>();

  private lastRequestKey: string | null = null;

  constructor() {
    effect(() => {
      const id = this.travelerId();
      const type = this.travelerType();
      if (id != null && id > 0) {
        this.loadTravelerDetails(id, type);
      }
    });
  }

  profile(): Record<string, unknown> | null {
    const root = this.traveler();
    if (!root) {
      return null;
    }
    const nested = root['data'];
    return nested && typeof nested === 'object'
      ? (nested as Record<string, unknown>)
      : null;
  }

  field(value: unknown): string {
    if (value == null || value === '') {
      return '-';
    }
    if (typeof value === 'object') {
      const label = resolveTravelerCountryLabel(
        value as { name?: string; iso_code?: string },
      );
      return label || '-';
    }
    return String(value);
  }

  dateField(value: unknown): string {
    if (value == null || value === '') {
      return '-';
    }
    const datePipe = new DatePipe('en-US');
    const parsed = new Date(String(value));
    if (isNaN(parsed.getTime())) {
      return String(value);
    }
    return datePipe.transform(parsed, 'dd/MM/yyyy') ?? String(value);
  }

  onEdit(): void {
    this.closeDialog.emit();
  }

  onConfirm(): void {
    this.continue.emit();
  }

  private loadTravelerDetails(
    travelerId: number,
    travelerType: 'user' | 'family_member',
  ): void {
    const requestKey = `${travelerId}:${travelerType}`;
    if (this.lastRequestKey === requestKey && this.isLoaded()) {
      return;
    }
    if (this.isLoading() && this.lastRequestKey === requestKey) {
      return;
    }

    this.lastRequestKey = requestKey;
    this.isLoading.set(true);
    this.error.set(null);
    this.isLoaded.set(false);
    this.traveler.set(null);

    this.trainOptionsService.getTravelerDetails(travelerId, travelerType).subscribe({
      next: (response) => {
        const envelope = response as { data: { travelers: Record<string, unknown>[] } };
        const travelerData = envelope.data.travelers[0];
        if (!travelerData || typeof travelerData !== 'object') {
          this.error.set('Failed to load traveler details');
          this.isLoading.set(false);
          return;
        }
        this.traveler.set(travelerData);
        this.isLoaded.set(true);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Failed to load traveler details');
        this.isLoading.set(false);
      },
    });
  }
}
