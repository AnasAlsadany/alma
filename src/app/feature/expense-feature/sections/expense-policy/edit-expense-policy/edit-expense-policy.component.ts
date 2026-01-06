import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { ExpenseService } from '../../../service/expense-service.service';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { RadioInputComponent } from 'shared/components/inputs/radio-input/radio-input.component';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-edit-expense-policy',
  standalone: true,
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    ReactiveFormsModule,
    InputTextComponent,
    SelectInputComponent,
    ToggleInputComponent,
  ],
  templateUrl: './edit-expense-policy.component.html',
  styleUrl: './edit-expense-policy.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditExpensePolicyComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private expenseService = inject(ExpenseService);
  private snackbarService = inject(SnackbarService);
  private translate = inject(TranslateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  editForm: FormGroup;
  isSubmitting = false;
  policyId: number | null = null;
  isLoading = true;

  currentLang: string = 'en';
  isArabic = false;

  // Cache for field errors to avoid repeated calculations
  private fieldErrors: Map<string, string> = new Map();

  categoryOptions: SelectOption[] = [
    { value: 'transportation', label: 'TRANSPORTATION' },
    { value: 'accommodation', label: 'ACCOMMODATION' },
    { value: 'meals', label: 'MEALS' },
    { value: 'other', label: 'OTHER' },
  ];

  approvalFlowTypeOptions: SelectOption[] = [
    { value: 'flat', label: 'FLAT' },
    { value: 'hierarchical', label: 'HIERARCHICAL' },
    { value: 'parallel', label: 'PARALLEL' },
  ];

  reimbursementModeOptions: SelectOption[] = [
    { value: 'wallet', label: 'WALLET' },
    { value: 'bank_transfer', label: 'BANK_TRANSFER' },
    { value: 'cash', label: 'CASH' },
  ];

  approverOptions: SelectOption[] = [
    { value: 1, label: 'Manager 1' },
    { value: 2, label: 'Manager 2' },
    { value: 3, label: 'Admin' },
  ];

  constructor() {
    this.editForm = this.createForm();
    // Subscribe to form value changes to update error cache
    this.editForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.fieldErrors.clear();
      this.cdr.markForCheck();
    });
    // Subscribe to form status changes
    this.editForm.statusChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.fieldErrors.clear();
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    // Get current language
    this.updateCurrentLanguage();

    // Subscribe to language changes
    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        this.currentLang = event.lang;
        this.isArabic = event.lang === 'ar';
        this.cdr.markForCheck();
      });

    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.policyId = params['id'] ? Number(params['id']) : null;
      if (this.policyId) {
        this.loadPolicyData();
      } else {
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateCurrentLanguage(): void {
    this.currentLang =
      this.translate.currentLang || this.translate.defaultLang || 'en';
    this.isArabic = this.currentLang === 'ar';
  }

  private createForm(): FormGroup {
    return this.fb.group({
      // Expense Policy Section
      expense_policy_name: ['', [Validators.required]],
      expense_policy_category: ['', [Validators.required]],
      receipt_required: [false],
      expense_policy_type: [false],
      // Approval Settings Section
      approval_settings: [false],
      auto_approval_enabled: [false],
      auto_approval_threshold_amount: [''],
      approval_timeline: [''],
      approval_flow_type: ['', [Validators.required]],
      approver_assignment: [''],

      // Reimbursement Settings Section
      reimbursement_settings: [false],
      reimbursement_mode: ['', [Validators.required]],
      reimbursement_enabled: [false],
      reimbursement_timeline: [''],
    });
  }

  private loadPolicyData(): void {
    // TODO: Replace with actual API call
    // this.expenseService.getExpensePolicy(this.policyId!).subscribe({
    //   next: (policy) => {
    //     this.populateForm(policy);
    //     this.isLoading = false;
    //   },
    //   error: (error) => {
    //     this.snackbarService.error(
    //       error.error?.message || 'Failed to load policy'
    //     );
    //     this.router.navigate(['/alma/expense/policy']);
    //   }
    // });

    // Temporary mock data
    const mockPolicy = {
      id: this.policyId,
      name: 'Flight expense policy',
      category: 'transportation',
      receipt_required: true,
      auto_approval_enabled: true,
      auto_approval_threshold_amount: '230',
      approval_timeline: '2 days',
      approval_flow_type: 'flat',
      approver_assignment: '',
      reimbursement_mode: 'wallet',
      reimbursement_enabled: true,
      reimbursement_timeline: '2 days',
    };
    this.populateForm(mockPolicy);
    this.isLoading = false;
    this.cdr.markForCheck();
  }

  private populateForm(policy: any): void {
    if (policy && this.editForm) {
      this.editForm.patchValue({
        expense_policy_name: policy.name || policy.expense_policy_name || '',
        expense_policy_category:
          policy.category || policy.expense_policy_category || '',
        receipt_required: policy.receipt_required || false,
        expense_policy_type: policy.expense_policy_type || false,
        approval_settings: policy.approval_settings || false,
        auto_approval_enabled: policy.auto_approval_enabled || false,
        auto_approval_threshold_amount:
          policy.auto_approval_threshold_amount || '',
        approval_timeline: policy.approval_timeline || '',
        approval_flow_type: policy.approval_flow_type || '',
        approver_assignment: policy.approver_assignment || '',
        reimbursement_settings: policy.reimbursement_settings || false,
        reimbursement_mode: policy.reimbursement_mode || '',
        reimbursement_enabled: policy.reimbursement_enabled || false,
        reimbursement_timeline: policy.reimbursement_timeline || '',
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/alma/expense/policy']);
  }

  onSubmit(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formData = this.editForm.value;

    // TODO: Replace with actual API call
    // this.expenseService.updateExpensePolicy(this.policyId!, formData).subscribe({
    //   next: (response) => {
    //     this.snackbarService.success(
    //       this.translate.instant('POLICY_UPDATED_SUCCESSFULLY') || 'Policy updated successfully'
    //     );
    //     this.router.navigate(['/alma/expense/policy']);
    //     this.isSubmitting = false;
    //   },
    //   error: (error) => {
    //     this.snackbarService.error(
    //       error.error?.message ||
    //       this.translate.instant('FAILED_TO_UPDATE_POLICY') ||
    //       'Failed to update policy'
    //     );
    //     this.isSubmitting = false;
    //   }
    // });

    // Temporary success message for now
    setTimeout(() => {
      this.snackbarService.success(
        this.translate.instant('POLICY_UPDATED_SUCCESSFULLY') ||
          'Policy updated successfully'
      );
      this.router.navigate(['/alma/expense/policy']);
      this.isSubmitting = false;
      this.cdr.markForCheck();
    }, 500);
  }

  getFieldError(fieldName: string): string {
    // Check cache first
    if (this.fieldErrors.has(fieldName)) {
      return this.fieldErrors.get(fieldName)!;
    }

    const field = this.editForm.get(fieldName);
    let error = '';
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        error =
          this.translate.instant('FIELD_REQUIRED') || 'This field is required';
      }
    }

    // Cache the result
    this.fieldErrors.set(fieldName, error);
    return error;
  }

  shouldShowError(fieldName: string): boolean {
    const field = this.editForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }
}
