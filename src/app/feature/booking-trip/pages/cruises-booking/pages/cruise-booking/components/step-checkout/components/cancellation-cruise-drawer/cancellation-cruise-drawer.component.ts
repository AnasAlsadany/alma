import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CruiseBookingService } from '../../../../../../shared/services/cruise-booking.service';
import type { CruiseCheckoutPolicies } from '../../../../../../services/models/cruise-checkout.models';

interface FeeRule {
  dateRange: string;
  fee: string;
  isFeeRed?: boolean;
}

interface PolicyData {
  policyTitle: string;
  tripName: string;
  feeTitle: string;
  feeDescription: string;
  rules: string[];
  feeTable: FeeRule[];
}

const STATIC_RULES = [
  'Free Cancellation till 12 Jun, 2:59 PM',
  'No refund if cancelled after 21 Sep, 3:00 PM',
  'Cancellations are only allowed before the Check-In Time.',
];

const STATIC_FEE_TABLE: FeeRule[] = [
  {
    dateRange: '91 days or more before departure',
    fee: 'Non-refundable. Tax non-refundable.',
    isFeeRed: true,
  },
  {
    dateRange: '61 – 90 days before departure',
    fee: '25% of total fare',
    isFeeRed: true,
  },
];

/** Split API policy prose into display lines (by sentence). */
function splitPolicySentences(text: string): string[] {
  const normalized = text.replace(/\u2013/g, '–').trim();
  if (!normalized) return [];

  const parts = normalized
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [normalized];
}

@Component({
  selector: 'app-cancellation-cruise-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cancellation-cruise-drawer.component.html',
  styleUrl: './cancellation-cruise-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CancellationCruiseDrawerComponent {
  private readonly bookingService = inject(CruiseBookingService);

  readonly tripName = input<string>('7 Nights Eastern Caribbean');
  readonly cancellationPolicyText = input<string | null>(null);
  readonly modificationPolicyText = input<string | null>(null);
  readonly checkoutPolicies = input<CruiseCheckoutPolicies | null>(null);

  /** From policies input, text input, or booking store (`data.policies.cancellation_policy`). */
  readonly backendCancellationPolicy = computed(() => {
    const fromPolicies = this.checkoutPolicies()?.cancellation_policy?.trim();
    if (fromPolicies) return fromPolicies;

    const fromInput = this.cancellationPolicyText()?.trim();
    if (fromInput) return fromInput;

    return this.bookingService.checkoutCancellationPolicy()?.trim() || null;
  });

  readonly backendModificationPolicy = computed(() => {
    const fromPolicies = this.checkoutPolicies()?.modification_policy?.trim();
    if (fromPolicies) return fromPolicies;

    const fromInput = this.modificationPolicyText()?.trim();
    if (fromInput) return fromInput;

    return this.bookingService.checkoutModificationPolicy()?.trim() || null;
  });

  readonly backendCancellationLines = computed(() => {
    const text = this.backendCancellationPolicy();
    return text ? splitPolicySentences(text) : [];
  });

  readonly backendModificationLines = computed(() => {
    const text = this.backendModificationPolicy();
    return text ? splitPolicySentences(text) : [];
  });

  readonly policyData = computed<PolicyData>(() => ({
    policyTitle: 'Cruise Cancellation Policies',
    tripName: this.tripName() || '7 Nights Eastern Caribbean',
    feeTitle: 'Cancellation fee (Price per passenger)',
    feeDescription:
      'Change and cancellation fees apply as per the policies outlined on the website.',
    rules: [...STATIC_RULES],
    feeTable: STATIC_FEE_TABLE,
  }));
}
