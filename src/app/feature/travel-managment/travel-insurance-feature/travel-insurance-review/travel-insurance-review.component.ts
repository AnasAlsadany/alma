import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import type { TravelInsurancePlanDetails } from '../mock/travel-insurance-plans.mock';
import { getTravelInsurancePlanDetailsById } from '../mock/travel-insurance-plans.mock';

@Component({
  selector: 'app-travel-insurance-review',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingSummaryCardComponent,
    PaymentOptionsCardComponent,
    FarsCardDetailsComponent,
  ],
  templateUrl: './travel-insurance-review.component.html',
  styleUrl: './travel-insurance-review.component.css',
})
export class TravelInsuranceReviewComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private paramSub: Subscription | null = null;

  data = signal<TravelInsurancePlanDetails | null>(null);

  insuranceCardData = signal<{
    name: string;
    location: string;
    checkIn: string;
    checkOut: string;
    policy: string;
    policyStatus: string;
    image: string;
    price?: number;
  }>({
    name: '',
    location: '',
    checkIn: 'Sun, 22 Jun 2025',
    checkOut: 'Mon, 29 Jun 2025',
    policy: '',
    policyStatus: '',
    image: '',
  });

  corporateWalletBalance = 2300;
  currency = 'SAR';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadPlan(id);
    this.paramSub = this.route.paramMap.subscribe((params) => {
      this.loadPlan(params.get('id') ?? '');
    });
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
  }

  private loadPlan(id: string): void {
    const details = getTravelInsurancePlanDetailsById(id);
    this.data.set(details);
    if (details) {
      this.insuranceCardData.set({
        name: details.providerName,
        location: details.planName,
        checkIn: 'Sun, 22 Jun 2025',
        checkOut: 'Mon, 29 Jun 2025',
        policy: '',
        policyStatus: '',
        image: details.providerLogo,
        price: details.totalPrice,
      });
    }
  }

  onPayNow(): void {
  }
}
