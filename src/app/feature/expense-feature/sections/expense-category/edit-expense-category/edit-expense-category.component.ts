import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnChanges,
  SimpleChanges,
  WritableSignal,
  inject,
} from '@angular/core';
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
import { SelectInputComponent, SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { ExpenseService } from '../../../service/expense-service.service';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-edit-expense-category',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    DrawerComponent,
    InputTextComponent,
    TextareaInputComponent,
    SelectInputComponent,
    ToggleInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './edit-expense-category.component.html',
  styleUrl: './edit-expense-category.component.css',
})
export class EditExpenseCategoryComponent implements OnInit, OnChanges {
  @Input({ required: true }) isVisible!: WritableSignal<boolean>;
  @Input() categoryData: any | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private expenseService = inject(ExpenseService);
  private snackbarService = inject(SnackbarService);
  private translate = inject(TranslateService);

  editForm: FormGroup;
  isSubmitting = false;

  statusOptions: SelectOption[] = [
    { value: 'true', label: 'ACTIVE' },
    { value: 'false', label: 'INACTIVE' }
  ];

  constructor() {
    this.editForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.categoryData) {
      this.populateForm();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['categoryData'] && this.categoryData) {
      this.populateForm();
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      expense_category_name: ['', [Validators.required]],
      notes: [''],
      max_limit_per_day: ['', [Validators.required]],
      status: ['true', [Validators.required]],
      receipt_required: [false]
    });
  }

  private populateForm(): void {
    if (this.categoryData && this.editForm) {
      this.editForm.patchValue({
        expense_category_name: this.categoryData.expense_category_name || '',
        notes: this.categoryData.notes || '',
        max_limit_per_day: this.categoryData.max_limit_per_day || '',
        status: this.categoryData.status !== undefined ? String(this.categoryData.status) : 'true',
        receipt_required: this.categoryData.receipt_required || false
      });
    }
  }

  onClose(): void {
    if (this.isVisible) {
      this.isVisible.set(false);
    }
    this.editForm.reset();
    this.categoryData = null;
    this.close.emit();
  }

  onSubmit(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formData = {
      ...this.editForm.value,
      status: this.editForm.value.status === 'true' || this.editForm.value.status === true
    };

    // TODO: Replace with actual API call
    // this.expenseService.updateExpenseCategory(this.categoryData.id, formData).subscribe({
    //   next: (response) => {
    //     this.snackbarService.success(
    //       this.translate.instant('CATEGORY_UPDATED_SUCCESSFULLY') || 'Category updated successfully'
    //     );
    //     this.saved.emit();
    //     this.onClose();
    //     this.isSubmitting = false;
    //   },
    //   error: (error) => {
    //     this.snackbarService.error(
    //       error.error?.message || 
    //       this.translate.instant('FAILED_TO_UPDATE_CATEGORY') || 
    //       'Failed to update category'
    //     );
    //     this.isSubmitting = false;
    //   }
    // });

    // Temporary success message for now
    setTimeout(() => {
      this.snackbarService.success(
        this.translate.instant('CATEGORY_UPDATED_SUCCESSFULLY') || 'Category updated successfully'
      );
      this.saved.emit();
      this.onClose();
      this.isSubmitting = false;
    }, 500);
  }

  getFieldError(fieldName: string): string {
    const field = this.editForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return this.translate.instant('FIELD_REQUIRED') || 'This field is required';
      }
    }
    return '';
  }

  shouldShowError(fieldName: string): boolean {
    const field = this.editForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }
}
