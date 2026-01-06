import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomBtnComponent } from "../../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../../shared/components/page-head/page-head.component";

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
  imports: [
    CommonModule,
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent
  ],
  templateUrl: './details-cashback-schema.component.html',
  styleUrl: './details-cashback-schema.component.css'
})
export class DetailsCashbackSchemaComponent implements OnInit {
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
      'Only round-trip bookings are valid'
    ],
    exclusionRules: [
      'Bookings entered manually',
      'Out of policy',
      'Refunded trips',
      'Bookings below SAR 100',
      'Paid with personal card'
    ]
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadSchemaDetails(id);
      }
    });
  }

  private loadSchemaDetails(id: string) {
    // In a real application, fetch schema details from API

    // Example API call (commented):
    // this.cashbackSchemaService.getSchemaById(id).subscribe(schema => {
    //   this.schemaDetails = {
    //     id: schema.id,
    //     tierLevel: schema.tierLevel,
    //     services: schema.services,
    //     period: schema.period,
    //     startDate: new Date(schema.startDate),
    //     minimumAmount: schema.minimumAmount,
    //     maximumAmount: schema.maximumAmount,
    //     incentivePercentage: schema.incentivePercentage,
    //     applicableRules: schema.applicableRules?.split('\n').filter(r => r.trim()) || [],
    //     exclusionRules: schema.exclusionRules?.split('\n').filter(r => r.trim()) || [],
    //   };
    // });

    // For demo purposes, update the ID if different
    if (id !== this.schemaDetails.id) {
      this.schemaDetails = {
        ...this.schemaDetails,
        id: id,
        tierLevel: `Tier ${id}`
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

  formatPercentage(percentage: number): string {
    return `${percentage}%`;
  }

  getServiceLabel(value: string): string {
    const serviceMap: { [key: string]: string } = {
      'flight': 'Flight',
      'hotel': 'Hotel',
      'car_rental': 'Car Rental',
      'train': 'Train',
      'insurance': 'Insurance'
    };
    return serviceMap[value] || value;
  }

  getPeriodLabel(value: string): string {
    const periodMap: { [key: string]: string } = {
      'monthly': 'Monthly',
      'quarterly': 'Quarterly',
      'yearly': 'Yearly'
    };
    return periodMap[value] || value;
  }

  onEdit(): void {
    this.router.navigate(['/alma/cashback/edit-cashback-schema', this.schemaDetails.id]);
  }
}
