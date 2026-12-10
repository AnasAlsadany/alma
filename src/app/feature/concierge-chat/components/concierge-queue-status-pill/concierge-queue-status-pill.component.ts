import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import {
  ConciergeQueueStatus,
  ConciergeQueueStatusItem,
  conciergeQueueStatusColors,
  conciergeQueueStatusFromApi,
  conciergeQueueStatusFromItem,
  conciergeQueueStatusLabelKey,
} from '../../services/utils/concierge-queue-status';

@Component({
  selector: 'app-concierge-queue-status-pill',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './concierge-queue-status-pill.component.html',
  styleUrl: './concierge-queue-status-pill.component.css',
})
export class ConciergeQueueStatusPillComponent {
  private readonly statusSignal = signal<ConciergeQueueStatus>(ConciergeQueueStatus.Open);

  /** Prefer passing the full request/item when available. */
  @Input()
  set item(value: ConciergeQueueStatusItem | null | undefined) {
    if (value) {
      this.statusSignal.set(conciergeQueueStatusFromItem(value));
    }
  }

  /** Direct API mapping when only status fields are known. */
  @Input()
  set fromApi(value: {
    status?: string | null;
    displayStatus?: string | null;
    isOpen?: boolean | null;
  } | null) {
    if (value) {
      this.statusSignal.set(conciergeQueueStatusFromApi(value));
    }
  }

  @Input()
  set status(value: ConciergeQueueStatus | string | null | undefined) {
    if (value == null || value === '') {
      return;
    }
    if (
      value === ConciergeQueueStatus.Open ||
      value === ConciergeQueueStatus.WaitingTmc ||
      value === ConciergeQueueStatus.WaitingTraveller ||
      value === ConciergeQueueStatus.Close
    ) {
      this.statusSignal.set(value);
      return;
    }
    this.statusSignal.set(
      conciergeQueueStatusFromApi({ status: String(value), displayStatus: String(value) }),
    );
  }

  readonly resolved = computed(() => this.statusSignal());
  readonly labelKey = computed(() => conciergeQueueStatusLabelKey(this.resolved()));
  readonly colors = computed(() => conciergeQueueStatusColors(this.resolved()));
  readonly cssClass = computed(() => `cq-status-pill--${this.resolved()}`);
}
