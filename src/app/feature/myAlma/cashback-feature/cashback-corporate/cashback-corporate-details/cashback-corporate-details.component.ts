import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomBtnComponent } from "../../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../../shared/components/page-head/page-head.component";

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
  imports: [
    CommonModule,
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent
  ],
  templateUrl: './cashback-corporate-details.component.html',
  styleUrl: './cashback-corporate-details.component.css'
})
export class CashbackCorporateDetailsComponent implements OnInit {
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
      'Only round-trip bookings are valid'
    ],
    exclusionRules: [
      'Bookings entered manually',
      'Out of policy',
      'Refunded trips',
      'Bookings below SAR 100',
      'Paid with personal card'
    ],
    status: 'Issued'
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadCorporateDetails(id);
      }
    });
  }

  private loadCorporateDetails(id: string) {
    // In a real application, fetch corporate cashback details from API

    // Example API call (commented):
    // this.cashbackService.getCorporateCashbackById(id).subscribe(data => {
    //   this.corporateDetails = {
    //     id: data.id,
    //     corporateName: data.corporateName,
    //     archivedDate: new Date(data.archivedDate),
    //     cashbackEarned: data.cashbackEarned,
    //     totalAchievedAmount: data.totalAchievedAmount,
    //     tierLevel: data.tierLevel,
    //     service: data.service,
    //     applicableRules: data.applicableRules?.split(',') || [],
    //     exclusionRules: data.exclusionRules?.split(',') || [],
    //     status: data.status,
    //   };
    // });

    // For demo purposes, update the ID if different
    if (id !== this.corporateDetails.id) {
      this.corporateDetails = {
        ...this.corporateDetails,
        id: id,
        corporateName: `Corporate ${id}`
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
      year: 'numeric'
    });
  }

  formatRules(rules: string[]): string {
    return rules.join(', ');
  }

  onLoadBalance(): void {
    // Add load balance logic here
  }
}
