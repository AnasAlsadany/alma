import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { RouterOutlet, Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { EsimBookingService } from '../../shared/services/esim-booking.service';
import {
  BookingPageHeadComponent,
} from '../../../../../../shared/components/booking-page-head/booking-page-head.component';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { FareSummaryComponent } from '../../../../shared/business/fare-summary/fare-summary.component';
import {
  BookingSuccessModalComponent,
} from '../../../../shared/business/booking-success-modal/booking-success-modal.component';

interface BookingDetailRow {
  key: string;
  value: string;
}

@Component({
  selector: 'app-esim-booking',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    BookingSuccessModalComponent
  ],
  templateUrl: './esim-booking.component.html',
  styleUrls: ['./esim-booking.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimBookingComponent {
  readonly bookingService = inject(EsimBookingService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);

  get myOrderRoute(): string {
    return `/${this.routingUtil.getAccountPrefix()}/booking-trip/esim`;
  }

  readonly bookingDetails = computed<BookingDetailRow[]>(() => {
    const plan = this.bookingService.selectedPlan();
    if (plan) {
      return [
        { key: 'Provider', value: plan.provider },
        { key: 'Plan', value: `${plan.country.name} - ${plan.data}` }
      ];
    }
    return [
      { key: 'Provider', value: 'Airalo' },
      { key: 'Plan', value: 'Local eSIM' }
    ];
  });

  readonly steps: readonly { number: number; label: string; path: string }[] = [
    { number: 1, label: 'Details', path: 'details' },
    { number: 2, label: 'Checkout', path: 'checkout' }
  ];

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    const currentStep = this.bookingService.currentStep();
    if (action === 'continue') {
      if (currentStep < 2) {
        this.navigateToStep(currentStep + 1);
      } else if (currentStep === 2) {
        this.navigateToStep(3);
      }
    } else if (action === 'book') {
      this.bookingService.openModal();
    }
  }

  navigateToStep(step: number): void {
    this.bookingService.setStep(step);
    if (step === 3) {
      this.router.navigate(['confirmation'], { relativeTo: this.route });
      return;
    }
    const stepObj = this.steps.find(s => s.number === step);
    if (stepObj) {
      this.router.navigate([stepObj.path], { relativeTo: this.route });
    }
  }
}
