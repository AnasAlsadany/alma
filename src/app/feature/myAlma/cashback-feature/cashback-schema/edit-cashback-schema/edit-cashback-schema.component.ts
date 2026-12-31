import { UpperCasePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { CashbackService } from '../../cashback.service';
import { CashbackOption } from '../../models/cashback.model';
import { cashbackErrorMessage } from '../../utils/cashback-error.util';
import {
  APPLICABLE_AMOUNT_RULE_KEY,
  EXCLUSION_AMOUNT_RULE_KEY,
  buildCashbackSchemaForm,
  buildSchemePayload,
  patchFormFromScheme,
  syncRuleAmountControl,
  toSelectOptions,
} from '../cashback-schema-form.util';

@Component({
  selector: 'app-edit-cashback-schema',
  imports: [
    UpperCasePipe,
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './edit-cashback-schema.component.html',
  styleUrl: './edit-cashback-schema.component.css',
})
export class EditCashbackSchemaComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly cashbackService = inject(CashbackService);
  private readonly snackbar = inject(SnackbarService);

  cashbackSchemaForm: FormGroup = buildCashbackSchemaForm(this.fb);

  schemaId: string | null = null;

  serviceOptions: SelectOption[] = [];
  applicableRuleOptions: SelectOption[] = [];
  exclusionRuleOptions: SelectOption[] = [];

  loading = true;
  saving = false;

  private ruleCatalog: CashbackOption[] = [];

  get periodOptions(): SelectOption[] {
    return [{ value: 'yearly', label: this.translate.instant('YEARLY') }];
  }

  get showApplicableAmount(): boolean {
    return this.isRuleSelected('applicableRules', APPLICABLE_AMOUNT_RULE_KEY);
  }

  get showExclusionAmount(): boolean {
    return this.isRuleSelected('exclusionRules', EXCLUSION_AMOUNT_RULE_KEY);
  }

  get applicableAmountLabel(): string {
    return this.ruleLabel(APPLICABLE_AMOUNT_RULE_KEY);
  }

  get exclusionAmountLabel(): string {
    return this.ruleLabel(EXCLUSION_AMOUNT_RULE_KEY);
  }

  ngOnInit(): void {
    this.watchRuleSelections();

    this.route.params
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.schemaId = params['id'] ?? null;
        if (this.schemaId) {
          this.loadOptions();
          this.loadSchema(this.schemaId);
        } else {
          this.loading = false;
          this.router.navigate(['/alma/cashback/list/cashback']);
        }
      });
  }

  private loadOptions(): void {
    this.cashbackService
      .getSchemeOptions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const options = response.data;
          this.ruleCatalog = [
            ...(options?.applicable_rules ?? []),
            ...(options?.exclusion_rules ?? []),
          ];
          this.serviceOptions = toSelectOptions(options?.services ?? []);
          this.applicableRuleOptions = toSelectOptions(options?.applicable_rules ?? []);
          this.exclusionRuleOptions = toSelectOptions(options?.exclusion_rules ?? []);
        },
        error: (error) => {
          this.snackbar.error(cashbackErrorMessage(error));
        },
      });
  }

  private loadSchema(id: string): void {
    this.loading = true;
    this.cashbackService
      .getScheme(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          patchFormFromScheme(this.cashbackSchemaForm, response.data);
          syncRuleAmountControl(
            this.cashbackSchemaForm,
            'applicableRules',
            'applicableAmount',
            APPLICABLE_AMOUNT_RULE_KEY,
          );
          syncRuleAmountControl(
            this.cashbackSchemaForm,
            'exclusionRules',
            'exclusionAmount',
            EXCLUSION_AMOUNT_RULE_KEY,
          );
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          this.snackbar.error(cashbackErrorMessage(error));
          this.router.navigate(['/alma/cashback/list/cashback']);
        },
      });
  }

  private watchRuleSelections(): void {
    this.cashbackSchemaForm
      .get('applicableRules')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() =>
        syncRuleAmountControl(
          this.cashbackSchemaForm,
          'applicableRules',
          'applicableAmount',
          APPLICABLE_AMOUNT_RULE_KEY,
        ),
      );

    this.cashbackSchemaForm
      .get('exclusionRules')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() =>
        syncRuleAmountControl(
          this.cashbackSchemaForm,
          'exclusionRules',
          'exclusionAmount',
          EXCLUSION_AMOUNT_RULE_KEY,
        ),
      );
  }

  private isRuleSelected(controlName: string, key: string): boolean {
    const value = this.cashbackSchemaForm.get(controlName)?.value;
    return Array.isArray(value) && value.map(String).includes(key);
  }

  private ruleLabel(key: string): string {
    const rule = this.ruleCatalog.find((item) => item.key === key);
    return rule?.label ?? '';
  }

  onCancel(): void {
    this.router.navigate(['/alma/cashback/list/cashback']);
  }

  onUpdate(): void {
    if (this.saving || !this.schemaId) {
      return;
    }

    if (this.cashbackSchemaForm.invalid) {
      this.cashbackSchemaForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.cashbackService
      .updateScheme(this.schemaId, buildSchemePayload(this.cashbackSchemaForm))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.saving = false;
          if (response.success === false) {
            this.snackbar.error(response.message);
            return;
          }
          this.snackbar.success(
            this.translate.instant('CASHBACK_SCHEME_UPDATED'),
          );
          this.router.navigate(['/alma/cashback/list/cashback']);
        },
        error: (error) => {
          this.saving = false;
          this.snackbar.error(cashbackErrorMessage(error));
        },
      });
  }

  isFieldInvalid(fieldName: string): boolean {
    if (fieldName === 'maximumAmount' && this.cashbackSchemaForm.hasError('maxAmountLessThanMin')) {
      const control = this.cashbackSchemaForm.get(fieldName);
      return !!(control && (control.dirty || control.touched));
    }

    const control = this.cashbackSchemaForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getFieldError(fieldName: string): string {
    const control = this.cashbackSchemaForm.get(fieldName);
    if (fieldName === 'minimumAmount' && control?.errors?.['maxDigits']) {
      return this.translate.instant('CASHBACK_MIN_AMOUNT_DIGITS');
    }
    if (fieldName === 'maximumAmount' && control?.errors?.['maxDigits']) {
      return this.translate.instant('CASHBACK_MAX_AMOUNT_DIGITS');
    }

    if (fieldName === 'maximumAmount' && this.cashbackSchemaForm.hasError('maxAmountLessThanMin')) {
      return this.translate.instant('CASHBACK_MAX_ABOVE_MIN');
    }

    if (!control || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      if (fieldName === 'services' || fieldName === 'applicableRules') {
        return this.translate.instant('CASHBACK_SELECT_AT_LEAST_ONE');
      }
      return this.translate.instant('FIELD_REQUIRED');
    }
    if (control.errors['amountRequired']) {
      return this.translate.instant('CASHBACK_RULE_AMOUNT_REQUIRED');
    }
    if (control.errors['percentageRange']) {
      return this.translate.instant('CASHBACK_PERCENTAGE_RANGE');
    }
    if (control.errors['maxDigits']) {
      return fieldName === 'minimumAmount'
        ? this.translate.instant('CASHBACK_MIN_AMOUNT_DIGITS')
        : this.translate.instant('CASHBACK_MAX_AMOUNT_DIGITS');
    }
    if (control.errors['min'] || control.errors['max']) {
      return this.translate.instant('INVALID_AMOUNT');
    }
    if (control.errors['maxlength']) {
      return this.translate.instant('MAX_LENGTH_ERROR');
    }

    return this.translate.instant('INVALID_FORMAT');
  }
}
