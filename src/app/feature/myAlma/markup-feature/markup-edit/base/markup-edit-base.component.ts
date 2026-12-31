import { inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SnackbarService } from 'shared/components/snackbar/snackbar.service';
import type { MarkupEditType, MarkupAmountType, MarkupAmountUnit } from '@markup-feature/models';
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

  onUpdate(): void {}
}
