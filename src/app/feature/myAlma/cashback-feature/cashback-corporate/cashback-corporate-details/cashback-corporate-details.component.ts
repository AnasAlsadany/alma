import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';

interface CashbackCorporateDetails {
  id: string;
  corporateName: string;
  archivedDate: Date | string;
  cashbackEarned: number;
  totalAchievedAmount: number;
  tierLevel: string;
  service: string;
  applicableRules: string[];
  exclusionRules: string[];
  status: string;
}

@Component({
  selector: 'app-cashback-corporate-details',
  imports: [TranslateModule, RouterLink, CustomBtnComponent],
  templateUrl: './cashback-corporate-details.component.html',
  styleUrl: './cashback-corporate-details.component.css',
})
export class CashbackCorporateDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly corporateListPath = '/alma/cashback/list/corporate';

  corporateDetails: CashbackCorporateDetails = {
    id: '1',
    corporateName: 'Aurex Consulting Group',
    archivedDate: new Date('2025-05-14'),
    cashbackEarned: 50000,
    totalAchievedAmount: 150000,
    tierLevel: 'Level 1',
    service: 'Flight',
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
    status: 'Issued',
  };

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const id = params['id'];
        if (id) {
          this.loadCorporateDetails(id);
        }
      });
  }

  private loadCorporateDetails(id: string): void {
    if (id !== this.corporateDetails.id) {
      this.corporateDetails = {
        ...this.corporateDetails,
        id,
        corporateName: `Corporate ${id}`,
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

  formatRules(rules: string[]): string {
    return rules.join(', ');
  }

  onLoadBalance(): void {}
}
