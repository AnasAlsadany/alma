import { inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import { toRulePayload } from '../../utils/markup-rule.mapper';
import type {
  MarkupEditType,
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

  abstract form: FormGroup;
  abstract getEditType(): MarkupEditType;

  protected createCommonFormGroup(initial?: Partial<IMarkupFormValue>): FormGroup {
    return this.fb.nonNullable.group({
      provider: [initial?.provider ?? '', Validators.required],
      country: [initial?.country ?? '', Validators.required],
      station: [initial?.station ?? '', Validators.required],
      markupType: [initial?.markupType ?? 'flat', Validators.required],
      amount: [initial?.amount ?? '0', Validators.required],
      amountUnit: [initial?.amountUnit ?? 'SAR'],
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
      tripType: this.resolveTripType(value),
      supplier: this.readString(value, 'supplier') || this.readString(value, 'provider'),
      airline: this.readString(value, 'airline') || this.readString(value, 'airlines'),
      fareClass: this.readString(value, 'fairClass'),
      sector: this.readString(value, 'sector') || this.readString(value, 'sectors'),
      markupType: this.readString(value, 'markupType'),
      markupUnit: this.readString(value, 'amountUnit'),
      amount: this.readString(value, 'amount') || '0',
    });
  }

  protected resolveTripType(value: Record<string, unknown>): string {
    return this.readString(value, 'tripType');
  }

  protected readString(value: Record<string, unknown>, key: string): string {
    const raw = value[key];
    return raw === undefined || raw === null ? '' : String(raw);
  }

  onUpdate(): void {}
}
