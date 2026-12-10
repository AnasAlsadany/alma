import type { FormGroup } from '@angular/forms';
import type { MarkupEditType, MarkupAmountType, MarkupAmountUnit } from '@markup-feature/models';

export interface IMarkupFormValue {
  provider: string;
  country: string;
  station: string;
  markupType: MarkupAmountType;
  amount: string;
  amountUnit: MarkupAmountUnit;
}

export interface IMarkupFormComponent {
  form: FormGroup;
  getEditType(): MarkupEditType;
  onCancel(): void;
  onUpdate(): void;
  toggleMarkupType(type: MarkupAmountType): void;
  toggleAmountUnit(unit: MarkupAmountUnit): void;
}
