import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  ExpensePolicyUi,
  ExpenseService,
} from '../../services/expense.service';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoExpenseComponent } from 'shared/svg/no-expense/no-expense.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { ConfirmCardComponent } from 'shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { AuthService } from '../../../Auth/auth.service';
import { DelegatedAccessService } from '../../../delegated-access/delegated-access.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-expense-policy',
  standalone: true,
  imports: [
    PageHeadComponent,
    TranslateModule,
    NoDataComponent,
    CustomBtnComponent,
    ConfirmCardComponent,
  ],
  templateUrl: './expense-policy.component.html',
  styleUrl: './expense-policy.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpensePolicyComponent implements OnInit, OnDestroy {
  private readonly expenseService = inject(ExpenseService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly authService = inject(AuthService);
  private readonly delegated = inject(DelegatedAccessService);
  private readonly destroy$ = new Subject<void>();

  expensePolicies: ExpensePolicyUi[] = [];
  readonly loading = signal(false);
  emptySvgComponent = NoExpenseComponent;

  showDeleteConfirm = signal(false);
  policyToDelete: ExpensePolicyUi | null = null;

  isAdmin(): boolean {
    return this.authService.getCurrentUser()?.role === 'super_admin';
  }

  private getRoleBasePath(): string {
    const role = this.authService.getCurrentUser()?.role;
    if (role === 'super_admin') return '/alma';
    if (role === 'corporate_admin' || this.delegated.managesCorporate()) return '/corporate';
    return '/staff';
  }

  ngOnInit(): void {
    this.loadExpensePolicies();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadExpensePolicies(): void {
    this.loading.set(true);
    this.expenseService
      .getExpensePolicies(15)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (policies) => {
          this.expensePolicies = policies;
          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.expensePolicies = [];
          this.loading.set(false);
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_LOAD_POLICIES') ??
            'Failed to load expense policies';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  onAddPolicy(): void {
    this.router.navigate([`${this.getRoleBasePath()}/expense/policy/add`]);
  }

  onEditPolicy(policy: ExpensePolicyUi): void {
    this.router.navigate([
      `${this.getRoleBasePath()}/expense/policy/edit`,
      policy.id,
    ]);
  }

  onDeletePolicy(policy: ExpensePolicyUi): void {
    this.policyToDelete = policy;
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    if (!this.policyToDelete) {
      return;
    }

    this.expenseService
      .deleteExpensePolicy(this.policyToDelete.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success(
            this.translate.instant('POLICY_DELETED_SUCCESSFULLY') ||
              'Policy deleted successfully',
          );
          this.loadExpensePolicies();
          this.cancelDelete();
        },
        error: (error: unknown) => {
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_DELETE_POLICY') ??
            'Failed to delete policy';
          this.snackbarService.error(message);
        },
      });
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.policyToDelete = null;
    this.cdr.markForCheck();
  }
}
