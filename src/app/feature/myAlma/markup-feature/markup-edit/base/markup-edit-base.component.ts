import { effect, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { MarkupService } from '../../services/markup.service';
import { MarkupState } from '../../state/markup.state';
import { toMarkupApiError, markupStatusMessage } from '../../utils/markup-api-error.util';
import { toRulePayload } from '../../utils/markup-rule.mapper';
import type {
  MarkupEditType,
  MarkupRuleDto,
  MarkupAmountType,
  MarkupAmountUnit,
  MarkupRulePayload,
} from '@markup-feature/models';
import type { IMarkupFormValue } from './markup-form.interface';

export abstract class MarkupEditBaseComponent {
  protected readonly fb = inject(FormBuilder);
  protected readonly router = inject(Router);
  protected readonly route = inject(ActivatedRoute);
  protected readonly snackbar: SnackbarService = inject(SnackbarService);
  protected readonly translate = inject(TranslateService);
  protected readonly markupService = inject(MarkupService);
  protected readonly markupState = inject(MarkupState);

  abstract form: FormGroup;
  abstract getEditType(): MarkupEditType;

  private prefilled = false;

  constructor() {
    const ruleId = this.route.snapshot.paramMap.get('id') ?? '';
    const profileId = this.route.snapshot.queryParamMap.get('profileId') ?? '';
    if (ruleId && profileId && !this.markupState.selectedProfile()) {
      this.markupState.loadProfileById(profileId, this.getEditType());
    }

    effect(() => {
      const id = this.route.snapshot.paramMap.get('id') ?? '';
      if (!id || this.prefilled) {
        return;
      }
      const rule = this.markupState.findRule(id);
      if (rule) {
        this.prefilled = true;
        this.applyRule(rule);
      }
    });
  }

  protected applyRule(rule: MarkupRuleDto): void {
    this.form.patchValue({
      provider: rule.supplier ?? '',
      country: rule.country ?? '',
      station: rule.station ?? '',
      markupType: rule.markupType === 'range' ? 'range' : 'flat',
      amount: String(rule.amount ?? '0'),
      amountUnit: rule.markupUnit === 'percent' ? '%' : 'SAR',
    });
    this.applyRuleExtras(rule);
  }

  protected applyRuleExtras(_rule: MarkupRuleDto): void {}

  protected createCommonFormGroup(initial?: Partial<IMarkupFormValue>): FormGroup {
    return this.fb.nonNullable.group({
      provider: [initial?.provider ?? '', Validators.required],
      country: [initial?.country ?? '', Validators.required],
      station: [initial?.station ?? '', Validators.required],
      markupType: [initial?.markupType ?? 'flat', Validators.required],
      amount: [initial?.amount ?? '0', Validators.required],
      amountUnit: [initial?.amountUnit ?? 'SAR'],
      rangeMin: [''],
      rangeMax: [''],
    });
  }

  toggleMarkupType(type: MarkupAmountType): void {
    this.form.patchValue({ markupType: type });
  }

  toggleAmountUnit(unit: MarkupAmountUnit): void {
    this.form.patchValue({ amountUnit: unit });
  }

  onCancel(): void {
    this.router.navigate(['/alma/markup']);
  }

  protected navigateBack(): void {
    this.router.navigate(['/alma/markup']);
  }

  buildRulePayload(): MarkupRulePayload {
    const value = (this.form.getRawValue() ?? {}) as Record<string, unknown>;
    return toRulePayload({
      serviceType: this.getEditType(),
      tripType: this.readString(value, 'tripType'),
      supplier: this.readString(value, 'supplier') || this.readString(value, 'provider'),
      airline: this.readString(value, 'airline') || this.readString(value, 'airlines'),
      fareClass: this.readString(value, 'fairClass'),
      sector: this.readString(value, 'sector'),
      markupType: this.readString(value, 'markupType'),
      markupUnit: this.readString(value, 'amountUnit'),
      amount: this.readString(value, 'amount') || '0',
      rangeMin: this.readString(value, 'rangeMin'),
      rangeMax: this.readString(value, 'rangeMax'),
    });
  }

  onUpdate(): void {
    const ruleId = this.route.snapshot.paramMap.get('id') ?? '';
    if (ruleId) {
      this.snackbar.error(this.translate.instant('MARKUP_RULE_EDIT_UNAVAILABLE'));
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackbar.error(this.translate.instant('PLEASE_FILL_REQUIRED_FIELDS'));
      return;
    }

    const profileId = this.markupState.selectedProfile()?.id;
    if (!profileId) {
      this.snackbar.error(this.translate.instant('MARKUP_NOT_SELECTED'));
      return;
    }

    const payload = this.buildRulePayload();

    this.markupService.createRule(profileId, payload).subscribe({
      next: () => {
        this.snackbar.success(this.translate.instant('MARKUP_UPDATED_SUCCESSFULLY'));
        this.markupState.refresh();
        this.navigateBack();
      },
      error: (error) => {
        const apiError = toMarkupApiError(error, this.translate.instant('MARKUP_SAVE_FAILED'));
        Object.keys(apiError.fieldErrors).forEach((key) => {
          const shortName = key.split('.').pop() ?? key;
          const control = this.form.get(shortName) ?? this.form.get(key);
          if (control) {
            control.setErrors({ ...(control.errors ?? {}), server: apiError.fieldErrors[key] });
          }
        });
        this.form.markAllAsTouched();
        this.snackbar.error(markupStatusMessage(apiError.status, apiError.message));
      },
    });
  }

  protected readString(value: Record<string, unknown>, key: string): string {
    const raw = value[key];
    return raw === undefined || raw === null ? '' : String(raw);
  }
}
