import {
  Component,
  input,
  computed,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import type { CancellationPolicy } from '../../../../services/models/hotel-details.models';
import type { CancellationTableRow, CancellationBulletRule } from '../../../../utils/cancellation-policy.utils';
import {
  buildCancellationTableRows,
  buildCancellationBulletRules,
} from '../../../../utils/cancellation-policy.utils';
import {
  HOTEL_BOOKING_TRANSLATION_KEYS,
  ARIA_LABELS,
  DEFAULTS,
  REFUND_STATUS,
} from '../../constants/hotel-details-booking.constants';

/**
 * Drawer component that displays hotel cancellation policy details.
 * Matches the design: header, room type, cancellation fee section with
 * bullet rules and date/fee table, plus optional inclusions.
 */
@Component({
  selector: 'app-cancellation-hotel-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cansllation-hotel-drawer.component.html',
  styleUrl: './cansllation-hotel-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CancellationHotelDrawerComponent {
  private readonly translate = inject(TranslateService);

  cancellationPolicy = input<CancellationPolicy | null>(null);
  roomName = input<string>(DEFAULTS.ROOM_NAME);
  currency = input<string>(DEFAULTS.CURRENCY);
  checkInDate = input<string>('');
  inclusions = input<ReadonlyArray<string>>([]);

  readonly translationKeys = HOTEL_BOOKING_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;

  readonly hasPolicy = computed(() => this.cancellationPolicy() !== null);

  readonly tableRows = computed<ReadonlyArray<CancellationTableRow>>(() => {
    const policy = this.cancellationPolicy();
    const checkIn = this.checkInDate();
    if (!policy || !checkIn) {
      return [
        {
          date: this.translate.instant('HOTEL_BOOKING.BEFORE_DATE'),
          fee: this.translate.instant('HOTEL_BOOKING.NON_REFUNDABLE_TAX'),
          isNonRefundable: true,
        },
        {
          date: this.translate.instant('HOTEL_BOOKING.AFTER_DATE'),
          fee: this.translate.instant('HOTEL_BOOKING.FULL_AMOUNT_FEE'),
          isNonRefundable: true,
        },
      ];
    }
    return buildCancellationTableRows(policy, checkIn, {
      ofBookingAmount: this.translate.instant(this.translationKeys.OF_BOOKING_AMOUNT),
      nonRefundable: this.translate.instant('HOTEL_BOOKING.NON_REFUNDABLE_TAX'),
      fullRefund: REFUND_STATUS.FULL_REFUND,
    });
  });

  readonly bulletRules = computed<ReadonlyArray<CancellationBulletRule>>(() => {
    const policy = this.cancellationPolicy();
    const checkIn = this.checkInDate();
    if (!policy || !checkIn) {
      return [
        { text: this.translate.instant('HOTEL_BOOKING.FREE_CANCELLATION_INFO'), isPositive: true },
        { text: this.translate.instant('HOTEL_BOOKING.NO_REFUND_INFO'), isPositive: false },
        { text: this.translate.instant('HOTEL_BOOKING.CANCELLATION_BEFORE_CHECKIN'), isPositive: true },
      ];
    }
    return buildCancellationBulletRules(policy, checkIn, {
      freeCancellationTill: (date) =>
        this.translate.instant('HOTEL_BOOKING.FREE_CANCELLATION_TILL_DATE', { date }),
      noRefundAfter: (date) =>
        this.translate.instant('HOTEL_BOOKING.NO_REFUND_AFTER_DATE', { date }),
      cancellationsBeforeCheckin: this.translate.instant(
        'HOTEL_BOOKING.CANCELLATION_BEFORE_CHECKIN'
      ),
    });
  });

  readonly displayInclusions = computed<ReadonlyArray<string>>(() => {
    const inc = this.inclusions();
    if (inc.length > 0) return inc;
    return [
      this.translate.instant('HOTEL_BOOKING.BREAKFAST_AVAILABLE'),
      this.translate.instant('HOTEL_BOOKING.LUNCH_DINNER_AVAILABLE'),
    ];
  });

  readonly policyDescription = computed(() => {
    const policy = this.cancellationPolicy();
    if (policy?.description) return policy.description;
    return this.translate.instant('HOTEL_BOOKING.CANCELLATION_POLICY_DESC');
  });

  trackByRow(_index: number, row: CancellationTableRow): string {
    return `${row.date}-${row.fee}`;
  }

  trackByBullet(_index: number, rule: CancellationBulletRule): string {
    return rule.text;
  }

  trackByInclusion(_index: number, item: string): string {
    return item;
  }
}
