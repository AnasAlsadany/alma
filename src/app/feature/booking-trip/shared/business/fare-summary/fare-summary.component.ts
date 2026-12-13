import { Component, computed, input, output } from '@angular/core';
import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { BaseFare, Discount, OtherService } from './models/fare-summary-input.model';
import { BookingAction, BookingType } from './models/booking-flow.model';
import { resolveStepConfig } from './services/booking-flow.resolver';

export type { BookingType, ButtonVariant } from './models/booking-flow.model';


interface BaseFareItem {
  name: string;
  amount: number;
}



const DEFAULT_CURRENCY = 'SAR';
const DEFAULT_CARD_CLASS = 'fare-summary-card';
const FLIGHT_TICKET_PRIORITY_KEY = 'flight ticket';

@Component({
  selector: 'app-fare-summary',
  standalone: true,
  imports: [CurrencyPipe, CustomBtnComponent, TranslateModule],
  templateUrl: './fare-summary.component.html',
  styleUrls: ['./fare-summary.component.css'],
})
export class FareSummaryComponent {
  // ============================================================================
  // Input Signals - Display Configuration
  // ============================================================================

  readonly titleKey = input<string>('FARE_SUMMARY');
  /** Interpolation params for base fare row labels (e.g. `{ count: 2 }` for adult tickets). */
  readonly baseFareTranslateParams = input<Record<string, unknown>>({});
  readonly currency = input<string>(DEFAULT_CURRENCY);
  readonly cardClass = input<string>(DEFAULT_CARD_CLASS);
  readonly bookingType = input<BookingType>('default');


  readonly baseFare = input<BaseFare>({});
  readonly otherServices = input<OtherService[]>([]);
  readonly discounts = input<Discount>({ percentage: 0, amount: 0 });
  readonly totalCost = input<number>(0);

  readonly currentStep = input<number>(1);
  readonly requiresApproval = input<boolean>(false);
  readonly approvedStatus = input<boolean>(false);
  readonly isLoading = input<boolean>(false);
  readonly isBookDisabled = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);
  /** When false the action buttons are hidden, for read-only fare summaries. */
  readonly showActions = input<boolean>(true);


  readonly action = output<BookingAction>();


  readonly baseFareItems = computed<BaseFareItem[]>(() => {
    const items = Object.entries(this.baseFare()).map(([name, amount]) => ({
      name,
      amount: amount ?? 0,
    }));

    return items.sort((a, b) => {
      // "Flight Ticket" comes first for better UX
      const aIsFlightTicket = a.name.toLowerCase().includes(FLIGHT_TICKET_PRIORITY_KEY);
      const bIsFlightTicket = b.name.toLowerCase().includes(FLIGHT_TICKET_PRIORITY_KEY);

      if (aIsFlightTicket && !bIsFlightTicket) return -1;
      if (!aIsFlightTicket && bIsFlightTicket) return 1;
      return 0;
    });
  });

  readonly stepConfig = computed(() => {
    return resolveStepConfig(this.bookingType(), this.currentStep());
  });

  readonly activeStepConfig = computed(() => {
    return this.showActions() ? this.stepConfig() : null;
  });


  handleAction(actionType: BookingAction): void {
    this.action.emit(actionType);
  }

  onVerifyGiftCard(): void {
    // TODO: Implement gift card verification logic
  }
}
