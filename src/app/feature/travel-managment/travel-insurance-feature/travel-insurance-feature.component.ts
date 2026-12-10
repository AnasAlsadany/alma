import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'src/app/shared/components/page-head/page-head.component';
import { TravelInsuranceCardComponent } from './components/travel-insurance-card/travel-insurance-card.component';
import type { TravelInsurancePlan } from './mock/travel-insurance-plans.mock';
import { TRAVEL_INSURANCE_PLANS_MOCK } from './mock/travel-insurance-plans.mock';

@Component({
  selector: 'app-travel-insurance-feature',
  standalone: true,
  imports: [CommonModule, TranslateModule, PageHeadComponent, TravelInsuranceCardComponent],
  templateUrl: './travel-insurance-feature.component.html',
  styleUrl: './travel-insurance-feature.component.css',
})
export class TravelInsuranceFeatureComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly plans = TRAVEL_INSURANCE_PLANS_MOCK;

  onSelectPlan(plan: TravelInsurancePlan): void {
    this.router.navigate(['details', plan.id], { relativeTo: this.route });
  }
}
