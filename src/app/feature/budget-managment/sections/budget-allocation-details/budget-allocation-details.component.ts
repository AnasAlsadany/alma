import { Component, OnInit, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router  } from '@angular/router';
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";

interface Employee {
  name: string;
  grade: string;
  budget: number;
}

interface BudgetAllocation {
  id: number;
  allocationType: string;
  department: string;
  budgetName: string;
  policy: string;
  budgetPeriod: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  employees: Employee[];
}

@Component({
  selector: 'app-budget-allocation-details',
  imports: [CommonModule, TranslateModule, PageHeadComponent, CustomBtnComponent],
  templateUrl: './budget-allocation-details.component.html',
  styleUrl: './budget-allocation-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class BudgetAllocationDetailsComponent implements OnInit {

  budgetAllocation = signal<BudgetAllocation>({
    id: 1,
    allocationType: 'department',
    department: 'Admin',
    budgetName: 'Executive Travel Budget',
    policy: '-Not set-',
    budgetPeriod: 'Monthly',
    startDate: '30-06-2025',
    endDate: '31-07-2025',
    totalAmount: 100000,
    employees: [
      {
        name: 'Fahad Abdullah Saud',
        grade: 'F',
        budget: 40000
      },
      {
        name: 'Ahmed Saeed Mansoori',
        grade: 'F',
        budget: 30000
      },
      {
        name: 'Sultan Faisal Al Jaber',
        grade: 'F',
        budget: 15000
      }
    ]
  });

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    // In a real application, you would fetch the budget allocation data based on the route parameter
    // const id = this.route.snapshot.paramMap.get('id');
    // this.loadBudgetAllocation(id);
  }

  formatCurrency(amount: number): string {
    return `SAR ${amount.toLocaleString()}`;
  }

  formatDate(dateString: string): string {
    // Convert date format if needed
    return dateString;
  }

  onEdit(): void {
    this.router.navigate(['/corporate/edit-department-budget', this.budgetAllocation().id]);
  }
}
