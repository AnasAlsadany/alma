import { Component, OnInit, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";

interface UserBudgetAllocation {
  id: number;
  allocationType: string;
  employeeName: string;
  role: string;
  department: string;
  budgetName: string;
  policy: string;
  budgetPeriod: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
}

@Component({
  selector: 'app-user-budget-details',
  imports: [CommonModule, TranslateModule, PageHeadComponent, CustomBtnComponent],
  templateUrl: './user-budget-details.component.html',
  styleUrl: './user-budget-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class UserBudgetDetailsComponent implements OnInit {

  userBudgetAllocation = signal<UserBudgetAllocation>({
    id: 1,
    allocationType: 'user',
    employeeName: 'Fahad Abdullah Saud',
    role: 'HR',
    department: 'Admin',
    budgetName: 'Executive Travel Budget',
    policy: '-Not set-',
    budgetPeriod: 'Monthly',
    startDate: '30-06-2025',
    endDate: '31-07-2025',
    totalAmount: 40000
  });

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    // In a real application, you would fetch the user budget allocation data based on the route parameter
    // const id = this.route.snapshot.paramMap.get('id');
    // this.loadUserBudgetAllocation(id);
  }

  formatCurrency(amount: number): string {
    return `SAR ${amount.toLocaleString()}`;
  }

  formatDate(dateString: string): string {
    // Convert date format if needed
    return dateString;
  }

  onEdit(): void {
    this.router.navigate(['/corporate/edit-user-budget', this.userBudgetAllocation().id]);
  }
}
