import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  WritableSignal,
  effect,
  inject,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { DrawerComponent } from '../../../../../../feature/booking-trip/shared/ui/drawer/drawer.component';
import { ExpenseService } from '../../../../services/expense.service';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { AuthService } from '../../../../../Auth/auth.service';

export type ExpenseManagmentFormMode = 'add' | 'edit';

export interface ExpenseManagmentFormData {
  id?: number | string;
  tripId?: string;
  traveler?: string | number;
  employeeId?: number | null;
  service?: string;
  expenseCategory?: string | number;
  expenseCategoryId?: number | null;
  expenseDate?: string;
  amount?: string;
  paymentMethod?: string;
  paymentMethodRaw?: string;
  notes?: string;
  receipt?: string;
}

@Component({
  selector: 'app-expense-managment-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    TextareaInputComponent,
    CustomBtnComponent,
    DrawerComponent,
  ],
  templateUrl: './expense-managment-form.component.html',
  styleUrl: './expense-managment-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseManagmentFormComponent implements OnInit {
  @Input({ required: true }) isVisible!: WritableSignal<boolean>;
  @Input() mode: ExpenseManagmentFormMode = 'add';
  @Input() expenseData: ExpenseManagmentFormData | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly expenseService = inject(ExpenseService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly authService = inject(AuthService);

  expenseForm!: FormGroup;
  selectedFile: File | null = null;
  existingReceiptName: string | null = null;
  isDragOver = false;
  readonly maxFileSize = 2 * 1024 * 1024;
  isSubmitting = false;

  travelerOptions: SelectOption[] = [];
  serviceTypeOptions: SelectOption[] = [];
  expenseCategoryOptions: SelectOption[] = [];
  paymentMethodOptions: SelectOption[] = [];

  constructor() {
    effect(() => {
      if (!this.isVisible()) {
        this.resetForm();
        return;
      }

      if (this.mode === 'edit' && this.expenseData) {
        this.populateForm();
      }
    });
  }

  ngOnInit(): void {
    this.createForm();

    // Corporate/staff can always load form-meta; admin only in update/edit mode
    if (this.isCorporate() || this.isStaff() || (this.isAdmin() && this.isEditMode)) {
      this.loadFormMeta();
    }

    if (this.isCorporate()) {
      this.expenseForm.get('traveler')?.setValidators([Validators.required]);
      this.expenseForm
        .get('traveler')
        ?.updateValueAndValidity({ emitEvent: false });
      this.loadTravelers();
    }
  }

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  get drawerTitleKey(): string {
    return this.isEditMode ? 'EDIT_EXPENSE' : 'ADD_EXPENSE';
  }

  get submitLabelKey(): string {
    if (this.isSubmitting) {
      return 'SAVING';
    }
    return this.isEditMode ? 'UPDATE' : 'SAVE';
  }

  isAdmin(): boolean {
    return this.authService.getCurrentUser()?.role === 'super_admin';
  }

  isCorporate(): boolean {
    return this.authService.getCurrentUser()?.role === 'corporate_admin';
  }

  isStaff(): boolean {
    return this.authService.getCurrentUser()?.role === 'employee';
  }

  createForm(): void {
    this.expenseForm = this.fb.group({
      tripId: ['', [Validators.required]],
      traveler: [''],
      serviceType: ['', [Validators.required]],
      expenseCategory: ['', [Validators.required]],
      expenseDate: ['', [Validators.required]],
      expenseAmount: ['', [Validators.required]],
      paymentMethod: ['', [Validators.required]],
      notes: [''],
    });
  }

  populateForm(): void {
    if (!this.expenseData || !this.expenseForm) {
      return;
    }

    this.expenseForm.patchValue({
      tripId: this.expenseData.tripId || '',
      traveler:
        this.expenseData.traveler || this.expenseData.employeeId || '',
      serviceType: this.normalizeOptionValue(this.expenseData.service),
      expenseCategory:
        this.expenseData.expenseCategoryId ??
        this.expenseData.expenseCategory ??
        '',
      expenseDate: this.expenseData.expenseDate || '',
      expenseAmount:
        this.expenseData.amount?.replace('SAR ', '').replace(/,/g, '') || '',
      paymentMethod: this.normalizeOptionValue(
        this.expenseData.paymentMethodRaw || this.expenseData.paymentMethod,
      ),
      notes:
        this.expenseData.notes && this.expenseData.notes !== '---'
          ? this.expenseData.notes
          : '',
    });

    this.existingReceiptName =
      this.expenseData.receipt && this.expenseData.receipt !== '---'
        ? this.expenseData.receipt
        : null;
    this.selectedFile = null;
    this.cdr.markForCheck();
  }

  onClose(): void {
    this.isVisible.set(false);
    this.resetForm();
    this.close.emit();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      this.handleFile(target.files[0]);
    }
  }

  removeFile(): void {
    this.selectedFile = null;
    this.existingReceiptName = null;
    this.cdr.markForCheck();
  }

  get displayedFileName(): string | null {
    return this.selectedFile?.name ?? this.existingReceiptName;
  }

  onSubmit(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const expenseRequestId = this.expenseData?.id;
    if (this.isEditMode && (expenseRequestId == null || expenseRequestId === '')) {
      this.snackbarService.error(
        this.translate.instant('FAILED_TO_UPDATE_EXPENSE') ||
          'Failed to update expense',
      );
      return;
    }

    this.isSubmitting = true;
    this.cdr.markForCheck();

    const formData = this.buildFormData();
    const request$ = this.isEditMode
      ? this.expenseService.updateExpenseRequest(expenseRequestId!, formData)
      : this.expenseService.createExpenseRequest(formData);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.snackbarService.success(
          this.translate.instant(
            this.isEditMode
              ? 'EXPENSE_UPDATED_SUCCESSFULLY'
              : 'EXPENSE_ADDED_SUCCESSFULLY',
          ) ||
            (this.isEditMode
              ? 'Expense updated successfully'
              : 'Expense added successfully'),
        );
        this.resetForm();
        this.isVisible.set(false);
        this.close.emit();
        this.submit.emit();
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
      error: (error: unknown) => {
        const message =
          (error as { error?: { message?: string } })?.error?.message ??
          this.translate.instant(
            this.isEditMode
              ? 'FAILED_TO_UPDATE_EXPENSE'
              : 'FAILED_TO_CREATE_EXPENSE',
          ) ??
          (this.isEditMode
            ? 'Failed to update expense'
            : 'Failed to create expense');
        this.snackbarService.error(message);
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    if (!this.expenseForm) {
      return;
    }

    this.expenseForm.reset();
    this.selectedFile = null;
    this.existingReceiptName = null;
    this.isDragOver = false;
    Object.keys(this.expenseForm.controls).forEach((key) => {
      this.expenseForm.get(key)?.setErrors(null);
      this.expenseForm.get(key)?.markAsUntouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.expenseForm.get(fieldName);
    if (control?.errors && control.touched && control.errors['required']) {
      return (
        this.translate.instant('FIELD_REQUIRED') || 'This field is required'
      );
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.expenseForm.get(fieldName);
    return !!(control?.invalid && control.touched);
  }

  private buildFormData(): FormData {
    const value = this.expenseForm.getRawValue();
    const formData = new FormData();

    formData.append('trip_id', String(value.tripId ?? ''));
    formData.append('service_type', String(value.serviceType ?? ''));
    formData.append(
      'expense_category_id',
      String(value.expenseCategory ?? ''),
    );
    formData.append('expense_date', this.toApiDate(value.expenseDate));
    formData.append('amount', String(value.expenseAmount ?? ''));
    formData.append('payment_method', String(value.paymentMethod ?? ''));

    if (value.notes) {
      formData.append('notes', String(value.notes));
    }

    // Corporate admin only: traveller_ids[]
    if (this.isCorporate() && value.traveler !== '' && value.traveler != null) {
      formData.append('traveller_ids[]', String(value.traveler));
    }

    if (this.selectedFile) {
      formData.append('receipt', this.selectedFile);
    }

    return formData;
  }

  private loadFormMeta(): void {
    this.expenseService
      .getExpenseRequestFormMeta()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (meta) => {
          this.serviceTypeOptions = meta.service_types.map((item) => ({
            value: item.value,
            label: item.label,
          }));
          this.paymentMethodOptions = meta.payment_methods.map((item) => ({
            value: item.value,
            label: item.label,
          }));
          this.expenseCategoryOptions = meta.expense_categories.map(
            (category) => ({
              value: category.id,
              label: category.name,
            }),
          );
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.serviceTypeOptions = [];
          this.paymentMethodOptions = [];
          this.expenseCategoryOptions = [];
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_LOAD_FORM_META') ??
            'Failed to load form options';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  private loadTravelers(): void {
    this.expenseService
      .getTravelers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (travelers) => {
          this.travelerOptions = travelers.map((traveler) => ({
            value: traveler.id,
            label: traveler.email
              ? `${traveler.name} (${traveler.email})`
              : traveler.name,
          }));
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.travelerOptions = [];
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_LOAD_TRAVELERS') ??
            'Failed to load travelers';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  private toApiDate(value: unknown): string {
    if (!value) {
      return '';
    }

    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) {
        return '';
      }
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, '0');
      const day = String(value.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    const asString = String(value);
    if (/^\d{4}-\d{2}-\d{2}/.test(asString)) {
      return asString.slice(0, 10);
    }

    const parsed = new Date(asString);
    if (Number.isNaN(parsed.getTime())) {
      return asString;
    }

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private handleFile(file: File): void {
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
    ];
    if (!allowedTypes.includes(file.type)) {
      this.snackbarService.error(
        this.translate.instant('INVALID_FILE_TYPE') ||
          'Please select a valid file type (PDF, JPEG, or PNG)',
      );
      return;
    }

    if (file.size > this.maxFileSize) {
      this.snackbarService.error(
        this.translate.instant('FILE_SIZE_EXCEEDED') ||
          'File size must be less than 2MB',
      );
      return;
    }

    this.selectedFile = file;
    this.existingReceiptName = null;
    this.cdr.markForCheck();
  }

  private normalizeOptionValue(value?: string): string {
    if (!value) {
      return '';
    }

    return value
      .trim()
      .toLowerCase()
      .replace(/&/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_');
  }
}
