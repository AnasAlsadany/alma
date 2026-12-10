import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';

interface CashbackSchemaDetails {
  id: string;
  tierLevel: string;
  services: string;
  period: string;
  startDate: Date | string;
  minimumAmount: number;
  maximumAmount: number;
  incentivePercentage: number;
  applicableRules: string[];
  exclusionRules: string[];
}

@Component({
  selector: 'app-details-cashback-schema',
  imports: [TranslateModule, RouterLink, CustomBtnComponent],
  templateUrl: './details-cashback-schema.component.html',
  styleUrl: './details-cashback-schema.component.css',
})
export class DetailsCashbackSchemaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly schemaListPath = '/alma/cashback/list/cashback';

  schemaDetails: CashbackSchemaDetails = {
    id: '1',
    tierLevel: 'Tier 1',
    services: 'Flight',
    period: 'Yearly',
    startDate: new Date('2025-05-14'),
    minimumAmount: 50000,
    maximumAmount: 99999,
    incentivePercentage: 0.5,
    applicableRules: [
      'Booked via platform',
      'Min SAR 500 per booking',
      'Must be company-paid',
      'Only round-trip bookings are valid',
    ],
    exclusionRules: [
      'Bookings entered manually',
      'Out of policy',
      'Refunded trips',
      'Bookings below SAR 100',
      'Paid with personal card',
    ],
  };

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const id = params['id'];
        if (id) {
          this.loadSchemaDetails(id);
        }
      });
  }

  private loadSchemaDetails(id: string): void {
    if (id !== this.schemaDetails.id) {
      this.schemaDetails = {
        ...this.schemaDetails,
        id,
        tierLevel: `Tier ${id}`,
      };
    }
  }

  formatCurrency(amount: number): string {
    return `SAR ${amount.toLocaleString()}`;
  }

  formatDate(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatPercentage(percentage: number): string {
    return `${percentage}%`;
  }

  getServiceLabel(value: string): string {
    const serviceMap: { [key: string]: string } = {
      flight: 'Flight',
      hotel: 'Hotel',
      car_rental: 'Car Rental',
      train: 'Train',
      insurance: 'Insurance',
    };
    return serviceMap[value] || value;
  }

  getPeriodLabel(value: string): string {
    const periodMap: { [key: string]: string } = {
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      yearly: 'Yearly',
    };
    return periodMap[value] || value;
  }

  onEdit(): void {
    this.router.navigate([
      '/alma/cashback/edit-cashback-schema',
      this.schemaDetails.id,
    ]);
  }
}
