import { Component, inject, OnInit, signal, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ExpenseService } from '../../service/expense-service.service';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoExpenseComponent } from 'shared/svg/no-expense/no-expense.component';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { ConfirmCardComponent } from 'shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-expense-policy',
  standalone: true,
  imports: [
    PageHeadComponent,
    TranslateModule,
    NoDataComponent,
    CustomBtnComponent,
    ConfirmCardComponent
  ],
  templateUrl: './expense-policy.component.html',
  styleUrl: './expense-policy.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpensePolicyComponent implements OnInit {
  private expenseService = inject(ExpenseService);
  private snackbarService = inject(SnackbarService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  expensePolicies: any[] = [];
  emptySvgComponent = NoExpenseComponent;

  // Delete confirmation state
  showDeleteConfirm = signal(false);
  policyToDelete: any = null;

  ngOnInit(): void {
    this.loadExpensePolicies();
  }

  loadExpensePolicies(): void {
    // TODO: Replace with actual API call
    // this.expenseService.getExpensePolicies().subscribe((policies) => {
    //   this.expensePolicies = policies;
    // });

    // Temporary mock data
    this.expensePolicies = [
      {
        id: 1,
        name: 'Default Expense Policy',
        description: 'It includes general rules for allowable expenses, spending limits, receipt requirements, and approval workflows.',
        status: true,
        corporate_assigned: 4
      },
      {
        id: 2,
        name: 'Default Expense Policy',
        description: 'It includes general rules for allowable expenses, spending limits, receipt requirements, and approval workflows.',
        status: false,
        corporate_assigned: 2
      },
      {
        id: 3,
        name: 'Default Expense Policy',
        description: 'It includes general rules for allowable expenses, spending limits, receipt requirements, and approval workflows.',
        status: false,
        corporate_assigned: 1
      },
      {
        id: 4,
        name: 'Default Expense Policy',
        description: 'It includes general rules for allowable expenses, spending limits, receipt requirements, and approval workflows.',
        status: false,
        corporate_assigned: 3
      }
    ];
  }

  onAddPolicy(): void {
    this.router.navigate(['/alma/expense/policy/add']);
  }

  onEditPolicy(policy: any): void {
    this.router.navigate(['/alma/expense/policy/edit', policy.id]);
  }

  onDeletePolicy(policy: any): void {
    this.policyToDelete = policy;
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    if (this.policyToDelete) {
      // TODO: Replace with actual API call
      // this.expenseService.deleteExpensePolicy(this.policyToDelete.id).subscribe({
      //   next: (response) => {
      //     this.snackbarService.success(
      //       this.translate.instant('POLICY_DELETED_SUCCESSFULLY') || 'Policy deleted successfully'
      //     );
      //     this.loadExpensePolicies();
      //     this.cancelDelete();
      //   },
      //   error: (error) => {
      //     this.snackbarService.error(
      //       error.error?.message ||
      //       this.translate.instant('FAILED_TO_DELETE_POLICY') ||
      //       'Failed to delete policy'
      //     );
      //   }
      // });

      // Temporary success message for now
      setTimeout(() => {
        this.snackbarService.success(
          this.translate.instant('POLICY_DELETED_SUCCESSFULLY') || 'Policy deleted successfully'
        );
        this.loadExpensePolicies();
        this.cancelDelete();
      }, 500);
    }
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.policyToDelete = null;
    this.cdr.markForCheck();
  }
}
