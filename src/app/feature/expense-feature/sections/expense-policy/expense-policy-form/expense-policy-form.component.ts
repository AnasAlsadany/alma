import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { distinctUntilChanged, filter, merge, switchMap } from 'rxjs';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { AuthService } from '../../../../Auth/auth.service';
import { DelegatedAccessService } from '../../../../delegated-access/delegated-access.service';
import { ClientService } from '../../../../myAlma/client/services/client.service';
import {
  ExpensePolicyFormMeta,
  ExpensePolicyPayload,
  ExpensePolicyStatus,
  ExpensePolicyUi,
  ExpenseService,
} from '../../../services/expense.service';
import {
  CORPORATE_ADMINS_QUERY,
  FALLBACK_MESSAGES,
  FORM_FIELDS,
  POLICY_LIST_PATHS,
  TRANSLATION_KEYS,
  USER_ROLES,
} from '../constants/expense-policy.constants';
import {
  ApiErrorBody,
  ExpensePolicyFormControls,
  FormFieldName,
} from '../models/expense-policy-form.model';

@Component({
  selector: 'app-expense-policy-form',
  standalone: true,
  imports: [
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    ReactiveFormsModule,
    InputTextComponent,
    SelectInputComponent,
    ToggleInputComponent,
  ],
  templateUrl: './expense-policy-form.component.html',
  styleUrl: './expense-policy-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpensePolicyFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly authService = inject(AuthService);
  private readonly delegated = inject(DelegatedAccessService);
  private readonly clientService = inject(ClientService);
  private readonly expenseService = inject(ExpenseService);
  private readonly destroyRef = inject(DestroyRef);

  readonly formFields = FORM_FIELDS;

  readonly isEditMode = signal(false);
  readonly policyId = signal<number | null>(null);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly isArabic = signal(false);
  readonly isAdminUser = signal(false);

  readonly categoryOptions = signal<SelectOption[]>([]);
  readonly approvalFlowTypeOptions = signal<SelectOption[]>([]);
  readonly reimbursementModeOptions = signal<SelectOption[]>([]);
  readonly approverOptions = signal<SelectOption[]>([]);
  readonly corporateOptions = signal<SelectOption[]>([]);

  readonly policyForm: FormGroup<ExpensePolicyFormControls> =
    this.createFormGroup();

  readonly pageTitleKey = computed(() =>
    this.isEditMode()
      ? TRANSLATION_KEYS.EDIT_TITLE
      : TRANSLATION_KEYS.ADD_TITLE,
  );

  readonly saveButtonKey = computed(() =>
    this.isSubmitting() ? TRANSLATION_KEYS.SAVING : TRANSLATION_KEYS.SAVE,
  );

  readonly isPolicySectionOpen = signal(true);
  readonly isApprovalSectionOpen = signal(true);
  readonly isReimbursementSectionOpen = signal(true);

  private pendingApproverAssignment: number | string | null = null;

  constructor() {
    merge(this.policyForm.valueChanges, this.policyForm.statusChanges)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.changeDetectorRef.markForCheck());

    this.watchSectionToggle(
      FORM_FIELDS.STATUS_TOGGLE,
      this.isPolicySectionOpen,
      () => this.updatePolicySectionValidators(this.isPolicySectionOpen()),
    );
    this.watchSectionToggle(
      FORM_FIELDS.APPROVAL_SETTINGS,
      this.isApprovalSectionOpen,
      () => this.updateApprovalSectionValidators(this.isApprovalSectionOpen()),
    );
    this.watchSectionToggle(
      FORM_FIELDS.REIMBURSEMENT_SETTINGS,
      this.isReimbursementSectionOpen,
      () =>
        this.updateReimbursementSectionValidators(
          this.isReimbursementSectionOpen(),
        ),
    );

    this.updateApprovalSectionValidators(true);
    this.updateReimbursementSectionValidators(true);
  }

  ngOnInit(): void {
    this.syncLanguage();
    this.isAdminUser.set(this.resolveIsAdmin());

    if (this.isAdminUser()) {
      this.enableCorporateValidation();
      this.loadCorporateOptions();
      this.watchCorporateForApprovers();
      this.loadFormMeta();
    } else {
      const corporateAdminId = this.resolveCorporateAdminId();
      this.loadFormMeta(corporateAdminId ? [corporateAdminId] : []);
    }

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        this.isArabic.set(event.lang === 'ar');
        this.changeDetectorRef.markForCheck();
      });

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const rawId = params.get('id');
        const parsedId = rawId ? Number(rawId) : null;
        const isValidId =
          parsedId !== null && Number.isFinite(parsedId) && parsedId > 0;

        this.policyId.set(isValidId ? parsedId : null);
        this.isEditMode.set(isValidId);

        if (isValidId && parsedId) {
          this.loadPolicyData(parsedId);
          return;
        }

        this.isLoading.set(false);
        this.changeDetectorRef.markForCheck();
      });
  }

  onCancel(): void {
    void this.router.navigate([this.getPolicyListPath()]);
  }

  onSubmit(): void {
    if (this.policyForm.invalid) {
      this.policyForm.markAllAsTouched();
      this.changeDetectorRef.markForCheck();
      return;
    }

    this.isSubmitting.set(true);
    const payload = this.buildPayload();
    const currentPolicyId = this.policyId();

    const request$ =
      this.isEditMode() && currentPolicyId
        ? this.expenseService.updateExpensePolicy(currentPolicyId, payload)
        : this.expenseService.createExpensePolicy(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.snackbarService.success(this.getSubmitSuccessMessage());
        void this.router.navigate([this.getPolicyListPath()]);
        this.isSubmitting.set(false);
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.snackbarService.error(this.getSubmitErrorMessage(error));
        this.isSubmitting.set(false);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  getFieldError(fieldName: FormFieldName): string {
    const field = this.policyForm.get(fieldName);
    if (field?.errors?.['required'] && field.touched) {
      return (
        this.translate.instant(TRANSLATION_KEYS.FIELD_REQUIRED) ||
        FALLBACK_MESSAGES.FIELD_REQUIRED
      );
    }
    return '';
  }

  shouldShowError(fieldName: FormFieldName): boolean {
    const field = this.policyForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }

  private createFormGroup(): FormGroup<ExpensePolicyFormControls> {
    return this.formBuilder.group<ExpensePolicyFormControls>({
      [FORM_FIELDS.CORPORATE]: this.formBuilder.nonNullable.control<
        string | number
      >(''),
      [FORM_FIELDS.NAME]: this.formBuilder.nonNullable.control('', {
        validators: [Validators.required],
      }),
      [FORM_FIELDS.CATEGORY]: this.formBuilder.nonNullable.control<
        string | number
      >('', { validators: [Validators.required] }),
      [FORM_FIELDS.RECEIPT_REQUIRED]:
        this.formBuilder.nonNullable.control(false),
      [FORM_FIELDS.STATUS_TOGGLE]: this.formBuilder.nonNullable.control(true),
      [FORM_FIELDS.APPROVAL_SETTINGS]:
        this.formBuilder.nonNullable.control(true),
      [FORM_FIELDS.AUTO_APPROVAL_ENABLED]:
        this.formBuilder.nonNullable.control(false),
      [FORM_FIELDS.AUTO_APPROVAL_THRESHOLD]:
        this.formBuilder.nonNullable.control<string | number>(''),
      [FORM_FIELDS.APPROVAL_TIMELINE]: this.formBuilder.nonNullable.control<
        string | number
      >('', { validators: [Validators.required] }),
      [FORM_FIELDS.APPROVAL_FLOW_TYPE]: this.formBuilder.nonNullable.control(
        '',
        { validators: [Validators.required] },
      ),
      [FORM_FIELDS.APPROVER_ASSIGNMENT]: this.formBuilder.nonNullable.control<
        string | number
      >('', { validators: [Validators.required] }),
      [FORM_FIELDS.REIMBURSEMENT_SETTINGS]:
        this.formBuilder.nonNullable.control(true),
      [FORM_FIELDS.REIMBURSEMENT_MODE]: this.formBuilder.nonNullable.control(
        '',
        { validators: [Validators.required] },
      ),
      [FORM_FIELDS.REIMBURSEMENT_TIMELINE]: this.formBuilder.nonNullable.control<
        string | number
      >('', { validators: [Validators.required] }),
      [FORM_FIELDS.REIMBURSEMENT_ENABLED]:
        this.formBuilder.nonNullable.control(false),
    });
  }

  private enableCorporateValidation(): void {
    const corporateControl = this.policyForm.controls[FORM_FIELDS.CORPORATE];
    corporateControl.setValidators([Validators.required]);
    corporateControl.updateValueAndValidity({ emitEvent: false });
  }

  private buildPayload(): ExpensePolicyPayload {
    const value = this.policyForm.getRawValue();
    const approverId = Number(value[FORM_FIELDS.APPROVER_ASSIGNMENT]);
    const status: ExpensePolicyStatus = value[FORM_FIELDS.STATUS_TOGGLE]
      ? 'active'
      : 'inactive';

    return {
      name: String(value[FORM_FIELDS.NAME] ?? '').trim(),
      expense_category_id: Number(value[FORM_FIELDS.CATEGORY]),
      receipt_required: !!value[FORM_FIELDS.RECEIPT_REQUIRED],
      auto_approval_threshold_amount: this.toNumber(
        value[FORM_FIELDS.AUTO_APPROVAL_THRESHOLD],
      ),
      approval_timeline: this.toNumber(value[FORM_FIELDS.APPROVAL_TIMELINE]),
      approval_flow_type: String(value[FORM_FIELDS.APPROVAL_FLOW_TYPE] ?? ''),
      approval_assignments:
        Number.isFinite(approverId) && approverId > 0 ? [approverId] : [],
      reimbursement_mode: String(value[FORM_FIELDS.REIMBURSEMENT_MODE] ?? ''),
      reimbursement_timeline: this.toNumber(
        value[FORM_FIELDS.REIMBURSEMENT_TIMELINE],
      ),
      status,
      corporate_ids: this.buildCorporateIds(value[FORM_FIELDS.CORPORATE]),
    };
  }

  private buildCorporateIds(selectedCorporate: unknown): number[] {
    if (!this.isAdminUser()) {
      return [];
    }

    const corporateAdminId = this.resolveCorporateAdminId(selectedCorporate);
    return corporateAdminId ? [corporateAdminId] : [];
  }

  private toNumber(value: unknown): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private resolveIsAdmin(): boolean {
    return this.authService.getCurrentUser()?.role === USER_ROLES.SUPER_ADMIN;
  }

  private resolveCorporateAdminId(
    selectedCorporate?: unknown,
  ): number | null {
    if (this.isAdminUser()) {
      const corporateId = Number(selectedCorporate);
      return Number.isFinite(corporateId) && corporateId > 0
        ? corporateId
        : null;
    }

    const currentUserId = Number(this.authService.getCurrentUser()?.id);
    return Number.isFinite(currentUserId) && currentUserId > 0
      ? currentUserId
      : null;
  }

  private syncLanguage(): void {
    const language =
      this.translate.currentLang || this.translate.defaultLang || 'en';
    this.isArabic.set(language === 'ar');
  }

  private getPolicyListPath(): string {
    const role = this.authService.getCurrentUser()?.role;
    if (role === USER_ROLES.SUPER_ADMIN) {
      return POLICY_LIST_PATHS.SUPER_ADMIN;
    }
    if (role === USER_ROLES.CORPORATE_ADMIN || this.delegated.managesCorporate()) {
      return POLICY_LIST_PATHS.CORPORATE_ADMIN;
    }
    return POLICY_LIST_PATHS.STAFF;
  }

  private loadFormMeta(corporateIds: number[] = []): void {
    this.expenseService
      .getExpensePolicyFormMeta(corporateIds)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (meta) => {
          this.applyFormMeta(meta, false);
          this.changeDetectorRef.markForCheck();
        },
        error: (error: unknown) => {
          if (!corporateIds.length) {
            this.resetMetaOptions();
          }
          this.approverOptions.set([]);
          this.snackbarService.error(
            this.extractErrorMessage(
              error,
              TRANSLATION_KEYS.FORM_META_FAILED,
              FALLBACK_MESSAGES.FORM_META_FAILED,
            ),
          );
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  private applyFormMeta(
    meta: ExpensePolicyFormMeta,
    employeesOnly: boolean,
  ): void {
    if (!employeesOnly) {
      this.categoryOptions.set(
        meta.categories.map((item) => ({
          value: item.id,
          label: item.name,
        })),
      );

      this.approvalFlowTypeOptions.set(
        meta.approval_flow_types.map((item) => ({
          value: item.value,
          label: item.label,
        })),
      );

      this.reimbursementModeOptions.set(
        meta.reimbursement_modes.map((item) => ({
          value: item.value,
          label: item.label,
        })),
      );
    }

    this.approverOptions.set(
      meta.employees.map((employee) => ({
        value: employee.id,
        label: employee.email
          ? `${employee.name} (${employee.email})`
          : employee.name,
      })),
    );

    this.restorePendingApproverAssignment();
  }

  private restorePendingApproverAssignment(): void {
    if (this.pendingApproverAssignment == null) {
      return;
    }

    const pendingValue = this.pendingApproverAssignment;
    const exists = this.approverOptions().some(
      (option) => String(option.value) === String(pendingValue),
    );

    if (exists) {
      this.policyForm.patchValue(
        { [FORM_FIELDS.APPROVER_ASSIGNMENT]: pendingValue },
        { emitEvent: false },
      );
    }

    this.pendingApproverAssignment = null;
  }

  private resetMetaOptions(): void {
    this.categoryOptions.set([]);
    this.approvalFlowTypeOptions.set([]);
    this.reimbursementModeOptions.set([]);
  }

  private watchCorporateForApprovers(): void {
    this.policyForm.controls[FORM_FIELDS.CORPORATE].valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
        filter((value) => value !== null && value !== undefined && value !== ''),
        switchMap((value) => {
          const corporateId = Number(value);
          this.policyForm.patchValue(
            { [FORM_FIELDS.APPROVER_ASSIGNMENT]: '' },
            { emitEvent: false },
          );
          this.approverOptions.set([]);
          this.changeDetectorRef.markForCheck();

          return this.expenseService.getExpensePolicyFormMeta(
            Number.isFinite(corporateId) && corporateId > 0
              ? [corporateId]
              : [],
          );
        }),
      )
      .subscribe({
        next: (meta) => {
          this.applyFormMeta(meta, true);
          this.changeDetectorRef.markForCheck();
        },
        error: () => {
          this.approverOptions.set([]);
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  private loadCorporateOptions(): void {
    this.clientService
      .getAllCorporates(
        CORPORATE_ADMINS_QUERY.PAGE,
        CORPORATE_ADMINS_QUERY.PER_PAGE,
        { is_active: CORPORATE_ADMINS_QUERY.IS_ACTIVE },
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const options: SelectOption[] = [];

          for (const corporate of response.data ?? []) {
            const corporateAdminId = Number(corporate.id);
            if (!Number.isFinite(corporateAdminId) || corporateAdminId <= 0) {
              continue;
            }

            options.push({
              value: corporateAdminId,
              label:
                corporate.corporate_profile?.name ||
                corporate.name ||
                corporate.email,
            });
          }

          this.corporateOptions.set(options);
          this.changeDetectorRef.markForCheck();
        },
        error: () => {
          this.corporateOptions.set([]);
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  private loadPolicyData(policyId: number): void {
    this.isLoading.set(true);
    this.changeDetectorRef.markForCheck();

    this.expenseService
      .getExpensePolicy(policyId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (policy) => {
          this.populateForm(policy);
          this.isLoading.set(false);
          this.changeDetectorRef.markForCheck();
        },
        error: (error: unknown) => {
          this.isLoading.set(false);
          this.snackbarService.error(
            this.extractErrorMessage(
              error,
              TRANSLATION_KEYS.LOAD_FAILED,
              FALLBACK_MESSAGES.LOAD_FAILED,
            ),
          );
          void this.router.navigate([this.getPolicyListPath()]);
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  private populateForm(policy: ExpensePolicyUi): void {
    const corporateId = policy.corporate_ids?.[0] ?? '';
    const approverId = policy.approval_assignments?.[0] ?? '';
    const hasApprovalData = !!(
      policy.approval_timeline ||
      policy.approval_flow_type ||
      policy.approval_assignments?.length ||
      policy.auto_approval_threshold_amount
    );
    const hasReimbursementData = !!(
      policy.reimbursement_mode || policy.reimbursement_timeline
    );

    this.pendingApproverAssignment = approverId || null;
    this.ensureCorporateOption(corporateId, policy);

    this.policyForm.patchValue(
      {
        [FORM_FIELDS.CORPORATE]: corporateId,
        [FORM_FIELDS.NAME]: policy.name || '',
        [FORM_FIELDS.CATEGORY]: policy.expense_category_id ?? '',
        [FORM_FIELDS.RECEIPT_REQUIRED]: policy.receipt_required || false,
        [FORM_FIELDS.STATUS_TOGGLE]: policy.status,
        [FORM_FIELDS.APPROVAL_SETTINGS]: hasApprovalData,
        [FORM_FIELDS.AUTO_APPROVAL_ENABLED]: false,
        [FORM_FIELDS.AUTO_APPROVAL_THRESHOLD]:
          policy.auto_approval_threshold_amount ?? '',
        [FORM_FIELDS.APPROVAL_TIMELINE]: policy.approval_timeline ?? '',
        [FORM_FIELDS.APPROVAL_FLOW_TYPE]: policy.approval_flow_type || '',
        [FORM_FIELDS.APPROVER_ASSIGNMENT]: '',
        [FORM_FIELDS.REIMBURSEMENT_SETTINGS]: hasReimbursementData,
        [FORM_FIELDS.REIMBURSEMENT_MODE]: policy.reimbursement_mode || '',
        [FORM_FIELDS.REIMBURSEMENT_TIMELINE]:
          policy.reimbursement_timeline ?? '',
        [FORM_FIELDS.REIMBURSEMENT_ENABLED]: false,
      },
      { emitEvent: false },
    );

    this.isPolicySectionOpen.set(!!policy.status);
    this.isApprovalSectionOpen.set(hasApprovalData);
    this.isReimbursementSectionOpen.set(hasReimbursementData);
    this.updatePolicySectionValidators(!!policy.status);
    this.updateApprovalSectionValidators(hasApprovalData);
    this.updateReimbursementSectionValidators(hasReimbursementData);

    if (corporateId) {
      this.loadFormMeta([Number(corporateId)]);
      return;
    }

    if (!this.isAdminUser()) {
      this.loadFormMeta();
    }
  }

  private watchSectionToggle(
    controlName:
      | typeof FORM_FIELDS.STATUS_TOGGLE
      | typeof FORM_FIELDS.APPROVAL_SETTINGS
      | typeof FORM_FIELDS.REIMBURSEMENT_SETTINGS,
    openSignal: ReturnType<typeof signal<boolean>>,
    onToggle: () => void,
  ): void {
    this.policyForm.controls[controlName].valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isOpen) => {
        openSignal.set(!!isOpen);
        onToggle();
        this.changeDetectorRef.markForCheck();
      });
  }

  private updatePolicySectionValidators(isOpen: boolean): void {
    this.setRequiredState(FORM_FIELDS.NAME, isOpen);
    this.setRequiredState(FORM_FIELDS.CATEGORY, isOpen);

    if (this.isAdminUser()) {
      this.setRequiredState(FORM_FIELDS.CORPORATE, isOpen);
    }
  }

  private updateApprovalSectionValidators(isOpen: boolean): void {
    this.setRequiredState(FORM_FIELDS.APPROVAL_TIMELINE, isOpen);
    this.setRequiredState(FORM_FIELDS.APPROVAL_FLOW_TYPE, isOpen);
    this.setRequiredState(FORM_FIELDS.APPROVER_ASSIGNMENT, isOpen);
  }

  private updateReimbursementSectionValidators(isOpen: boolean): void {
    this.setRequiredState(FORM_FIELDS.REIMBURSEMENT_MODE, isOpen);
    this.setRequiredState(FORM_FIELDS.REIMBURSEMENT_TIMELINE, isOpen);
  }

  private setRequiredState(controlName: FormFieldName, isRequired: boolean): void {
    const control = this.policyForm.get(controlName);
    if (!control) {
      return;
    }

    control.setValidators(isRequired ? [Validators.required] : []);
    control.updateValueAndValidity({ emitEvent: false });
  }

  private ensureCorporateOption(
    corporateId: number | string,
    policy: ExpensePolicyUi,
  ): void {
    if (!corporateId || !this.isAdminUser()) {
      return;
    }

    const currentOptions = this.corporateOptions();
    const exists = currentOptions.some(
      (option) => String(option.value) === String(corporateId),
    );
    if (exists) {
      return;
    }

    const corporateName =
      policy.corporates?.find(
        (corporate) => String(corporate.id) === String(corporateId),
      )?.name || `Corporate #${corporateId}`;

    this.corporateOptions.set([
      ...currentOptions,
      {
        value: Number(corporateId),
        label: corporateName,
      },
    ]);
  }

  private getSubmitSuccessMessage(): string {
    if (this.isEditMode()) {
      return (
        this.translate.instant(TRANSLATION_KEYS.UPDATED) ||
        FALLBACK_MESSAGES.UPDATED
      );
    }

    return (
      this.translate.instant(TRANSLATION_KEYS.CREATED) ||
      FALLBACK_MESSAGES.CREATED
    );
  }

  private getSubmitErrorMessage(error: unknown): string {
    if (this.isEditMode()) {
      return this.extractErrorMessage(
        error,
        TRANSLATION_KEYS.UPDATE_FAILED,
        FALLBACK_MESSAGES.UPDATE_FAILED,
      );
    }

    return this.extractErrorMessage(
      error,
      TRANSLATION_KEYS.CREATE_FAILED,
      FALLBACK_MESSAGES.CREATE_FAILED,
    );
  }

  private extractErrorMessage(
    error: unknown,
    translationKey: string,
    fallback: string,
  ): string {
    const apiMessage = (error as ApiErrorBody)?.error?.message;
    return apiMessage ?? this.translate.instant(translationKey) ?? fallback;
  }
}
