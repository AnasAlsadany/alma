import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  WritableSignal,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DrawerComponent } from '../../../../../feature/booking-trip/shared/ui/drawer/drawer.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  ExpenseCategoryStatus,
  ExpenseCategoryUi,
  ExpenseService,
} from '../../../services/expense.service';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-expense-category-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    DrawerComponent,
    InputTextComponent,
    TextareaInputComponent,
    SelectInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './expense-category-form.component.html',
  styleUrl: './expense-category-form.component.css',
})
export class ExpenseCategoryFormComponent implements OnChanges {
  @Input({ required: true }) isVisible!: WritableSignal<boolean>;
  @Input() categoryData: ExpenseCategoryUi | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);
  private readonly expenseService = inject(ExpenseService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly categoryForm: FormGroup = this.createFormGroup();
  isSubmitting = false;

  statusOptions: SelectOption[] = [
    { value: 'true', label: 'ACTIVE' },
    { value: 'false', label: 'INACTIVE' },
  ];

  get isEditMode(): boolean {
    return !!this.categoryData?.id;
  }

  get drawerHeaderKey(): string {
    return this.isEditMode ? 'EDIT_EXPENSE_CATEGORY' : 'ADD_EXPENSE_CATEGORY';
  }

  get submitButtonKey(): string {
    return this.isEditMode ? 'UPDATE' : 'SAVE';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['categoryData'] || changes['isVisible']) {
      if (this.isEditMode) {
        this.populateForm();
      } else if (this.isVisible?.()) {
        this.categoryForm.reset({
          expense_category_name: '',
          notes: '',
          max_limit_per_day: '',
          status: 'true',
        });
      }
    }
  }

  onClose(): void {
    if (this.isVisible) {
      this.isVisible.set(false);
    }
    this.categoryForm.reset({
      expense_category_name: '',
      notes: '',
      max_limit_per_day: '',
      status: 'true',
    });
    this.close.emit();
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const payload = this.buildPayload();

    const request$ =
      this.isEditMode && this.categoryData?.id
        ? this.expenseService.updateExpenseCategory(this.categoryData.id, payload)
        : this.expenseService.createExpenseCategory(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        const successKey = this.isEditMode
          ? 'CATEGORY_UPDATED_SUCCESSFULLY'
          : 'CATEGORY_CREATED_SUCCESSFULLY';
        const fallback = this.isEditMode
          ? 'Category updated successfully'
          : 'Category created successfully';

        this.snackbarService.success(
          this.translate.instant(successKey) || fallback,
        );
        this.saved.emit();
        this.onClose();
        this.isSubmitting = false;
      },
      error: (error: unknown) => {
        const failKey = this.isEditMode
          ? 'FAILED_TO_UPDATE_CATEGORY'
          : 'FAILED_TO_CREATE_CATEGORY';
        const fallback = this.isEditMode
          ? 'Failed to update category'
          : 'Failed to create category';
        const message =
          (error as { error?: { message?: string } })?.error?.message ??
          this.translate.instant(failKey) ??
          fallback;
        this.snackbarService.error(message);
        this.isSubmitting = false;
      },
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.categoryForm.get(fieldName);
    if (field?.errors && field.touched && field.errors['required']) {
      return (
        this.translate.instant('FIELD_REQUIRED') || 'This field is required'
      );
    }
    return '';
  }

  shouldShowError(fieldName: string): boolean {
    const field = this.categoryForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }

  private createFormGroup(): FormGroup {
    return this.fb.group({
      expense_category_name: ['', [Validators.required]],
      notes: [''],
      max_limit_per_day: ['', [Validators.required]],
      status: ['true', [Validators.required]],
    });
  }

  private populateForm(): void {
    if (!this.categoryData) {
      return;
    }

    this.categoryForm.patchValue({
      expense_category_name: this.categoryData.expense_category_name || '',
      notes: this.categoryData.notes || '',
      max_limit_per_day: this.categoryData.max_limit_per_day || '',
      status:
        this.categoryData.status !== undefined
          ? String(this.categoryData.status)
          : 'true',
    });
  }

  private buildPayload(): {
    name: string;
    notes: string;
    max_limit_per_day: number;
    status: ExpenseCategoryStatus;
  } {
    const value = this.categoryForm.getRawValue();
    const statusRaw = value.status;
    const status: ExpenseCategoryStatus =
      statusRaw === true || statusRaw === 'true' ? 'active' : 'inactive';

    return {
      name: String(value.expense_category_name ?? ''),
      notes: String(value.notes ?? ''),
      max_limit_per_day: Number(value.max_limit_per_day ?? 0),
      status,
    };
  }
}
