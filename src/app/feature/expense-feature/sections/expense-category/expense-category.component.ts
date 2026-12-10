import { Component, inject, OnInit, OnDestroy, signal, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ExpenseCategoryUi, ExpenseService } from '../../services/expense.service';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoExpenseComponent } from 'shared/svg/no-expense/no-expense.component';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { ExpenseCategoryFormComponent } from './expense-category-form/expense-category-form.component';
import { ConfirmCardComponent } from 'shared/components/cards/confirm-card/confirm-card.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-expense-category',
  imports: [
    PageHeadComponent,
    TranslateModule,
    NoDataComponent,
    CustomBtnComponent,
    ExpenseCategoryFormComponent,
    ConfirmCardComponent
  ],
  templateUrl: './expense-category.component.html',
  styleUrl: './expense-category.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseCategoryComponent implements OnInit, OnDestroy {
  private expenseService = inject(ExpenseService);
  private snackbarService = inject(SnackbarService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  expenseCategories: ExpenseCategoryUi[] = [];
  readonly loading = signal(false);
  emptySvgComponent = NoExpenseComponent;

  isFormModalOpen = signal(false);
  selectedCategory: ExpenseCategoryUi | null = null;

  showDeleteConfirm = signal(false);
  categoryToDelete: ExpenseCategoryUi | null = null;

  ngOnInit(): void {
    this.loadExpenseCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadExpenseCategories(): void {
    this.loading.set(true);
    this.expenseService.getExpenseCategories(15)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (categories) => {
          this.expenseCategories = categories;
          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.expenseCategories = [];
          this.loading.set(false);
          const message =
            (error as any)?.error?.message ??
            this.translate.instant('FAILED_TO_LOAD_CATEGORY') ??
            'Failed to load expense categories';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  onAddCategory(): void {
    this.selectedCategory = null;
    this.isFormModalOpen.set(true);
  }

  onEditCategory(category: ExpenseCategoryUi): void {
    this.selectedCategory = category;
    this.isFormModalOpen.set(true);
  }

  onDeleteCategory(category: ExpenseCategoryUi): void {
    this.categoryToDelete = category;
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    if (this.categoryToDelete) {
      this.expenseService
        .deleteExpenseCategory(this.categoryToDelete.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snackbarService.success(
              this.translate.instant('CATEGORY_DELETED_SUCCESSFULLY') ||
                'Category deleted successfully',
            );
            this.loadExpenseCategories();
            this.cancelDelete();
          },
          error: (error: unknown) => {
            const message =
              (error as any)?.error?.message ??
              this.translate.instant('FAILED_TO_DELETE_CATEGORY') ??
              'Failed to delete category';
            this.snackbarService.error(message);
          },
        });
    }
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.categoryToDelete = null;
    this.cdr.markForCheck();
  }

  onCategorySaved(): void {
    this.loadExpenseCategories();
  }

  onFormClose(): void {
    this.isFormModalOpen.set(false);
    this.selectedCategory = null;
  }
}
