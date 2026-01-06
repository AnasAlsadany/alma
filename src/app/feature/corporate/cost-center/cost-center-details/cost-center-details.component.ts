import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";

interface CostCenterDetails {
  id: string;
  costCenterId: string;
  invoiceProfile: string;
  costCenterName: string;
  costCenterBudget: number;
  costCenterHeads: string[];
  origin: string;
  destination: string;
  bookingType: string;
  employee: string;
  bookedBy: string;
  amount: number;
}

@Component({
  selector: 'app-cost-center-details',
  standalone: true,
  imports: [CommonModule, TranslateModule, CustomBtnComponent, PageHeadComponent],
  templateUrl: './cost-center-details.component.html',
  styleUrl: './cost-center-details.component.css'
})
export class CostCenterDetailsComponent implements OnInit {

  costCenterDetails: CostCenterDetails = {
    id: 'CC-101',
    costCenterId: 'CC-101',
    invoiceProfile: 'BADAEL',
    costCenterName: 'Facility',
    costCenterBudget: 5000,
    costCenterHeads: [
      'Badael.Tumamak@bupa.com.sa',
      'Badael.heena@bupa.com.sa'
    ],
    origin: 'JED',
    destination: 'RUH',
    bookingType: 'Flight + Hotel',
    employee: 'Sarah Ahmed',
    bookedBy: 'Self',
    amount: 1701
  };

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadCostCenterDetails(id);
      }
    });
  }

  private loadCostCenterDetails(id: string) {
    // In a real application, fetch cost center details from API

    // For demo purposes, update the ID if different
    if (id !== this.costCenterDetails.id) {
      this.costCenterDetails = {
        ...this.costCenterDetails,
        id: id,
        costCenterId: id,
        costCenterName: `Cost Center ${id}`,
        costCenterBudget: 5000 + Math.floor(Math.random() * 1000)
      };
    }
  }

  formatCurrency(amount: number): string {
    return `SAR ${amount.toLocaleString()}`;
  }

  onEdit(): void {
    this.router.navigate(['/corporate/edit-cost-center', this.costCenterDetails.id]);
  }

  getBreadcrumbTitle(): string {
    return `${this.costCenterDetails.costCenterId} ${this.costCenterDetails.invoiceProfile}`;
  }

  getBreadcrumbPath(): string {
    return `Cost Center `;
  }
}
