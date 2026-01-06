import {
  Component,
  input,
  output,
  computed
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { BaseFare, OtherService, Discount } from '../../../pages/flight-bookings/booking.service';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';


@Component({
  selector: 'app-fare-summary',
  standalone: true,
  imports: [CurrencyPipe, UpperCasePipe, CustomBtnComponent, TranslateModule],
  templateUrl: './fare-summary.component.html',
  styleUrls: ['./fare-summary.component.css']
})
export class FareSummaryComponent {

  /* =======================
     INPUT SIGNALS
  ======================= */

  titleKey = input<string>('FARE_SUMMARY');
  currency = input<string>('SAR');
  cardClass = input<string>('fare-summary-card');

  baseFare = input<BaseFare>({});
  otherServices = input<OtherService[]>([]);
  discounts = input<Discount>({ percentage: 0, amount: 0 });
  totalCost = input<number>(0);

  currentStep = input<number>(1);
  requiresApproval = input<boolean>(false);
  approvedStatus = input<boolean>(false);
  /* =======================
     OUTPUT SIGNAL
  ======================= */

  action = output<'continue' | 'book' | 'submit_approval'>();

  /* =======================
     COMPUTED
  ======================= */

  baseFareItems = computed(() => {
    const items = Object.entries(this.baseFare()).map(([name, amount]) => ({
      name,
      amount: amount ?? 0
    }));

    return items.sort((a, b) => {
      // "Flight Ticket" comes first
      if (a.name.toLowerCase().includes('flight ticket')) return -1;
      if (b.name.toLowerCase().includes('flight ticket')) return 1;
      return 0;
    });
  });


  /* =======================
     ACTIONS
  ======================= */

  onContinue() {
    this.action.emit('continue');
  }

  onCheckout() {
    this.action.emit('continue'); // Re-using continue for simplicity, parent handles routing
  }

  onBook() {
    this.action.emit('book');
  }

  onSubmitApproval() {
    this.action.emit('submit_approval');
  }
}
