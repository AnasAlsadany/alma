import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import {
  ExpenseRequestDetailsUi,
  ExpenseService,
} from '../../../services/expense.service';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";
import { ExpenseCardComponent } from 'shared/components/cards/expense-card/expense-card.component';
import { AuthService } from '../../../../Auth/auth.service';
import { ExpenseManagmentFormComponent } from '../components/expense-managment-form/expense-managment-form.component';

@Component({
  selector: 'app-expense-details',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    TextareaInputComponent,
    SelectInputComponent,
    PageHeadComponent,
    ExpenseCardComponent,
    ExpenseManagmentFormComponent
  ],
  templateUrl: './expense-details.component.html',
  styleUrl: './expense-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseDetailsComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private expenseService = inject(ExpenseService);
  private snackbarService = inject(SnackbarService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();
  private authService = inject(AuthService);

  expenseId: string = '';
  isReimbursementMode = false;
  expense = signal<ExpenseRequestDetailsUi | null>(null);
  loading = signal(false);
  isSubmitting = signal(false);
  approvalPreviewLoading = signal(false);

  // Modal states
  showAcceptModal = signal(false);
  showRejectModal = signal(false);
  showEditModal = signal(false);
  showEditSlider = signal(false);

  // Forms
  acceptForm!: FormGroup;
  rejectForm!: FormGroup;
  editForm!: FormGroup;

  // Payment method options
  paymentMethodOptions = [
    { label: 'Wallet', value: 'wallet' },
    { label: 'Bank Transfer', value: 'bank_transfer' },
    { label: 'Credit Card', value: 'credit_card' },
    { label: 'Personal Card', value: 'personal_card' },
    { label: 'Debit Card', value: 'debit_card' },
    { label: 'Cash', value: 'cash' },
  ];

  ngOnInit(): void {
    this.isReimbursementMode =
      this.router.url.includes('/expense/reimbursement') ||
      this.router.url.includes('/expense/request');

    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.expenseId = params['id'] || '';
      if (this.expenseId) {
        this.loadExpenseDetails();
      }
    });

    this.initForms();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForms(): void {
    this.acceptForm = this.fb.group({
      paymentMethod: [{ value: '', disabled: true }],
      amount: [{ value: '', disabled: true }],
      comment: ['', Validators.required],
    });

    this.rejectForm = this.fb.group({
      reason: ['', Validators.required],
    });

    this.editForm = this.fb.group({
      paymentMethod: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      comment: [''],
    });
  }

  loadExpenseDetails(): void {
    this.loading.set(true);
    this.expenseService
      .getExpenseRequest(this.expenseId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.expense.set(data);
          this.populateEditForm();
          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.expense.set(null);
          this.loading.set(false);
          const message =
            (error as { error?: { message?: string } })?.error?.message ??
            this.translate.instant('FAILED_TO_LOAD_EXPENSE_DETAILS') ??
            'Failed to load expense details';
          this.snackbarService.error(message);
          this.cdr.markForCheck();
        },
      });
  }

  populateEditForm(): void {
    const current = this.expense();
    if (!current) {
      return;
    }

    this.editForm.patchValue({
      paymentMethod:
        current.reimburseMethod?.toLowerCase().replace(/\s+/g, '_') ||
        'wallet',
      amount:
        current.reimburseAmount?.replace('SAR ', '').replace(/,/g, '') || '',
      comment: '',
    });
  }

  openAcceptModal(): void {
    this.acceptForm.reset({
      paymentMethod: '',
      amount: '',
      comment: '',
    });
    this.acceptForm.get('paymentMethod')?.disable({ emitEvent: false });
    this.acceptForm.get('amount')?.disable({ emitEvent: false });
    this.showAcceptModal.set(true);
    this.loadActionPreview();
  }

  closeAcceptModal(): void {
    this.showAcceptModal.set(false);
    this.approvalPreviewLoading.set(false);
    this.acceptForm.reset({
      paymentMethod: '',
      amount: '',
      comment: '',
    });
    this.acceptForm.get('paymentMethod')?.disable({ emitEvent: false });
    this.acceptForm.get('amount')?.disable({ emitEvent: false });
  }

  openRejectModal(): void {
    this.showRejectModal.set(true);
    this.rejectForm.reset();
  }

  closeRejectModal(): void {
    this.showRejectModal.set(false);
    this.rejectForm.reset();
  }

  openEditModal(): void {
    this.showEditSlider.set(true);
  }

  closeEditModal(): void {
    this.showEditModal.set(false);
  }

  closeEditSlider(): void {
    this.showEditSlider.set(false);
  }

  onSubmitEditSlider(_event?: unknown): void {
    this.closeEditSlider();
    this.loadExpenseDetails();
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

  private getRoleBasePath(): string {
    if (this.isAdmin()) return '/alma';
    if (this.isCorporate()) return '/corporate';
    return '/staff';
  }

  private loadActionPreview(): void {
    if (!this.expenseId) {
      return;
    }

    this.approvalPreviewLoading.set(true);
    const preview$ = this.isReimbursementMode
      ? this.expenseService.getExpenseReimbursementPreview(this.expenseId)
      : this.expenseService.getExpenseApprovalPreview(this.expenseId);

    preview$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (preview) => {
        this.acceptForm.patchValue({
          paymentMethod: preview.payment_method || '',
          amount: preview.amount || '',
        });
        this.acceptForm.get('paymentMethod')?.disable({ emitEvent: false });
        this.acceptForm.get('amount')?.disable({ emitEvent: false });
        this.approvalPreviewLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (error: unknown) => {
        this.approvalPreviewLoading.set(false);
        const message =
          (error as { error?: { message?: string } })?.error?.message ??
          this.translate.instant('FAILED_TO_LOAD_APPROVAL_PREVIEW') ??
          'Failed to load approval preview';
        this.snackbarService.error(message);
        this.cdr.markForCheck();
      },
    });
  }

  onSubmitAccept(): void {
    if (this.acceptForm.invalid || this.isSubmitting()) {
      this.acceptForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const comment = String(this.acceptForm.get('comment')?.value ?? '').trim();
    if (!comment) {
      this.acceptForm.get('comment')?.markAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.isSubmitting.set(true);

    const request$ = this.isReimbursementMode
      ? this.expenseService.acceptExpenseReimbursement(this.expenseId, {
          paid_amount: Number(
            this.acceptForm.getRawValue().amount ?? 0,
          ),
          comment,
        })
      : this.expenseService.approveExpenseRequest(this.expenseId, { comment });

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.snackbarService.success(
          this.translate.instant('EXPENSE_ACCEPTED_SUCCESSFULLY'),
        );
        this.closeAcceptModal();
        this.loadExpenseDetails();
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        const message =
          (error as { error?: { message?: string } })?.error?.message ??
          this.translate.instant('FAILED_TO_ACCEPT_EXPENSE') ??
          'Failed to accept expense';
        this.snackbarService.error(message);
        this.cdr.markForCheck();
      },
    });
  }

  onSubmitReject(): void {
    if (this.rejectForm.invalid || this.isSubmitting()) {
      this.rejectForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const comment = String(this.rejectForm.get('reason')?.value ?? '').trim();
    if (!comment) {
      this.rejectForm.get('reason')?.markAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.isSubmitting.set(true);

    const request$ = this.isReimbursementMode
      ? this.expenseService.rejectExpenseReimbursement(this.expenseId, {
          comment,
        })
      : this.expenseService.rejectExpenseRequest(this.expenseId, { comment });

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.snackbarService.success(
          this.translate.instant('EXPENSE_REJECTED_SUCCESSFULLY'),
        );
        this.closeRejectModal();
        this.loadExpenseDetails();
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        const message =
          (error as { error?: { message?: string } })?.error?.message ??
          this.translate.instant('FAILED_TO_REJECT_EXPENSE') ??
          'Failed to reject expense';
        this.snackbarService.error(message);
        this.cdr.markForCheck();
      },
    });
  }

  onSubmitEdit(): void {
    if (this.editForm.valid) {
      // TODO: Replace with actual API call
      console.log('Update expense:', this.editForm.value);
      this.snackbarService.success(this.translate.instant('EXPENSE_UPDATED_SUCCESSFULLY'));
      this.closeEditModal();
      this.loadExpenseDetails();
    }
  }

  get backLink(): string {
    const section = this.isReimbursementMode
      ? this.isStaff()
        ? 'request'
        : 'reimbursement'
      : 'managment';
    return `${this.getRoleBasePath()}/expense/${section}`;
  }

  goBack(): void {
    this.router.navigate([this.backLink]);
  }

  get pageSubtitleKey(): string {
    if (!this.isReimbursementMode) {
      return 'EXPENSE_MANAGEMENT';
    }
    return this.isStaff() ? 'EXPENSE_REQUEST' : 'EXPENSE_REIMBURSEMENT';
  }

  getStatusClass(status?: string | null): string {
    const current = this.expense();
    if (current?.statusClass) {
      return current.statusClass;
    }

    if (!status) {
      return '';
    }

    const statusMap: { [key: string]: string } = {
      Pending: 'status-pending',
      Accepted: 'status-accepted',
      Modified: 'status-modified',
      Rejected: 'status-rejected',
      Paid: 'status-paid',
    };
    return statusMap[status] || '';
  }
}
