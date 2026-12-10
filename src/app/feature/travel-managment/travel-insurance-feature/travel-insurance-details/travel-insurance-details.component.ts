import {
  Component,
  inject,
  signal,
  OnInit,
  OnDestroy,
  computed,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { RadioOption } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import type { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { TravelInsurancePlanDetails } from '../mock/travel-insurance-plans.mock';
import { getTravelInsurancePlanDetailsById } from '../mock/travel-insurance-plans.mock';

@Component({
  selector: 'app-travel-insurance-details',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    FarsCardDetailsComponent,
    RadioInputComponent,
    SelectInputComponent,
  ],
  templateUrl: './travel-insurance-details.component.html',
  styleUrl: './travel-insurance-details.component.css',
})
export class TravelInsuranceDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private paramSub: Subscription | null = null;

  data = signal<TravelInsurancePlanDetails | null>(null);
  expandedBenefitId = signal<string | null>(null);

  activateService: 'all_world' | 'specific_country' = 'all_world';
  selectedCountry = '';
  selectedBlockedCountries: string[] = [];

  activateOptions: RadioOption[] = [
    { value: 'all_world', label: 'TRAVEL_INSURANCE.ALL_AROUND_WORLD' },
    { value: 'specific_country', label: 'TRAVEL_INSURANCE.SELECT_SPECIFIC_COUNTRY' },
  ];

  countryOptions: SelectOption[] = [
    { value: 'saudi_arabia', label: 'Saudi Arabia' },
    { value: 'uae', label: 'United Arab Emirates' },
    { value: 'egypt', label: 'Egypt' },
    { value: 'jordan', label: 'Jordan' },
    { value: 'turkey', label: 'Turkey' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'usa', label: 'United States' },
    { value: 'france', label: 'France' },
    { value: 'spain', label: 'Spain' },
  ];

  blockedCountryOptions: SelectOption[] = [
    { value: 'Italy', label: 'Italy' },
    { value: 'Singapore', label: 'Singapore' },
    { value: 'Germany', label: 'Germany' },
    { value: 'Morocco', label: 'Morocco' },
    { value: 'Iran', label: 'Iran' },
    { value: 'North Korea', label: 'North Korea' },
    { value: 'Syria', label: 'Syria' },
    { value: 'Cuba', label: 'Cuba' },
    { value: 'Venezuela', label: 'Venezuela' },
  ];

  readonly fareSummary = computed(() => {
    const d = this.data();
    if (!d?.fareSummary) return null;
    return d.fareSummary;
  });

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
    if (details?.blockedCountries) {
      this.selectedBlockedCountries = [...details.blockedCountries];
    }
  }

  toggleBenefit(id: string): void {
    this.expandedBenefitId.update((current) => (current === id ? null : id));
  }

  isExpanded(id: string): boolean {
    return this.expandedBenefitId() === id;
  }

  onActivate(): void {
    console.log('Activate', this.data(), this.activateService, this.selectedBlockedCountries);
  }

  onAccept(): void {
    this.onActivate();
    const id = this.data()?.id;
    if (id) {
      this.router.navigate(['/corporate/travel-insurance/review', id], { relativeTo: this.route });
    }
  }
}
