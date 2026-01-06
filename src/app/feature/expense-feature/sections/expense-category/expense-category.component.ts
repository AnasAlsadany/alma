import { Component, inject, OnInit, OnDestroy, signal, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ExpenseService } from '../../service/expense-service.service';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoExpenseComponent } from 'shared/svg/no-expense/no-expense.component';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { EditExpenseCategoryComponent } from './edit-expense-category/edit-expense-category.component';
import { CreateExpenseCategoryComponent } from './create-expense-category/create-expense-category.component';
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
    EditExpenseCategoryComponent,
    CreateExpenseCategoryComponent,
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

  expenseCategories: any[] = [];
  emptySvgComponent = NoExpenseComponent;

  // Modal states
  isEditModalOpen = signal(false);
  isCreateModalOpen = signal(false);
  selectedCategory: any = null;

  // Delete confirmation state
  showDeleteConfirm = signal(false);
  categoryToDelete: any = null;

  ngOnInit(): void {
    this.loadExpenseCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadExpenseCategories(): void {
    this.expenseService.getExpenseCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe((categories) => {
        this.expenseCategories = categories;
        this.cdr.markForCheck();
      });
  }

  onAddCategory(): void {
    this.isCreateModalOpen.set(true);
  }

  onEditCategory(category: any): void {
    this.selectedCategory = category;
    this.isEditModalOpen.set(true);
  }

  onDeleteCategory(category: any): void {
    this.categoryToDelete = category;
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    if (this.categoryToDelete) {
      // TODO: Replace with actual API call
      // this.expenseService.deleteExpenseCategory(this.categoryToDelete.id).subscribe({
      //   next: (response) => {
      //     this.snackbarService.success(
      //       this.translate.instant('CATEGORY_DELETED_SUCCESSFULLY') || 'Category deleted successfully'
      //     );
      //     this.loadExpenseCategories();
      //     this.cancelDelete();
      //   },
      //   error: (error) => {
      //     this.snackbarService.error(
      //       error.error?.message ||
      //       this.translate.instant('FAILED_TO_DELETE_CATEGORY') ||
      //       'Failed to delete category'
      //     );
      //   }
      // });

      // Temporary success message for now
      setTimeout(() => {
        this.snackbarService.success(
          this.translate.instant('CATEGORY_DELETED_SUCCESSFULLY') || 'Category deleted successfully'
        );
        this.loadExpenseCategories();
        this.cancelDelete();
      }, 500);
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

  onEditClose(): void {
    this.isEditModalOpen.set(false);
    this.selectedCategory = null;
  }

  onCreateClose(): void {
    this.isCreateModalOpen.set(false);
  }
}
