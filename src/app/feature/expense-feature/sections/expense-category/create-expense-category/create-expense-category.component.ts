import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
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
  selector: 'app-create-expense-category',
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
  templateUrl: './create-expense-category.component.html',
  styleUrl: './create-expense-category.component.css',
})
export class CreateExpenseCategoryComponent implements OnInit {
  @Input({ required: true }) isVisible!: WritableSignal<boolean>;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private expenseService = inject(ExpenseService);
  private snackbarService = inject(SnackbarService);
  private translate = inject(TranslateService);

  createForm: FormGroup;
  isSubmitting = false;

  statusOptions: SelectOption[] = [
    { value: 'true', label: 'ACTIVE' },
    { value: 'false', label: 'INACTIVE' }
  ];

  constructor() {
    this.createForm = this.createFormGroup();
  }

  ngOnInit(): void {
    // Form is already initialized in constructor
  }

  private createFormGroup(): FormGroup {
    return this.fb.group({
      expense_category_name: ['', [Validators.required]],
      notes: [''],
      max_limit_per_day: ['', [Validators.required]],
      status: ['true', [Validators.required]],
      receipt_required: [false]
    });
  }

  onClose(): void {
    if (this.isVisible) {
      this.isVisible.set(false);
    }
    this.createForm.reset();
    this.close.emit();
  }

  onSubmit(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formData = {
      ...this.createForm.value,
      status: this.createForm.value.status === 'true' || this.createForm.value.status === true
    };

    // TODO: Replace with actual API call
    // this.expenseService.createExpenseCategory(formData).subscribe({
    //   next: (response) => {
    //     this.snackbarService.success(
    //       this.translate.instant('CATEGORY_CREATED_SUCCESSFULLY') || 'Category created successfully'
    //     );
    //     this.saved.emit();
    //     this.onClose();
    //     this.isSubmitting = false;
    //   },
    //   error: (error) => {
    //     this.snackbarService.error(
    //       error.error?.message || 
    //       this.translate.instant('FAILED_TO_CREATE_CATEGORY') || 
    //       'Failed to create category'
    //     );
    //     this.isSubmitting = false;
    //   }
    // });

    // Temporary success message for now
    setTimeout(() => {
      this.snackbarService.success(
        this.translate.instant('CATEGORY_CREATED_SUCCESSFULLY') || 'Category created successfully'
      );
      this.saved.emit();
      this.onClose();
      this.isSubmitting = false;
    }, 500);
  }

  getFieldError(fieldName: string): string {
    const field = this.createForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return this.translate.instant('FIELD_REQUIRED') || 'This field is required';
      }
    }
    return '';
  }

  shouldShowError(fieldName: string): boolean {
    const field = this.createForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }
}

