import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  input,
  OnInit,
  output,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../../shared/components/inputs/select-input/select-input.component';
import type { CostCenter, CostCenterPayload } from '../../services/models/cost-center-api.model';
import type { CostCenterFormMode } from '../../services/models/cost-center.model';
import { CostCenterFormFacade } from '../../services/store/facade/cost-center-form.facade';

@Component({
  selector: 'app-cost-center-form',
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    InputTextComponent,
    SelectInputComponent,
  ],
  templateUrl: './cost-center-form.component.html',
  styleUrl: './cost-center-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CostCenterFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly translate = inject(TranslateService);
  readonly formFacade = inject(CostCenterFormFacade);

  readonly mode = input<CostCenterFormMode>('add');
  readonly initialValue = input<CostCenter | null>(null);

  readonly save = output<CostCenterPayload>();
  readonly cancel = output<void>();

  readonly costCenterForm: FormGroup = this.fb.group({
    code: ['', [Validators.required, Validators.maxLength(50)]],
    invoice_profile_id: ['', [Validators.required]],
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    budget: ['', [Validators.required, Validators.min(0)]],
    heads: [[], [Validators.required, Validators.minLength(1)]],
    employees: [[], [Validators.required, Validators.minLength(1)]],
    amount: ['', [Validators.required, Validators.min(0)]],
  });

  readonly invoiceProfileOptions = computed(() => {
    const profiles = this.formFacade.formOptions()?.invoice_profiles ?? [];
    return profiles.map((profile) => ({
      value: profile.id,
      label: profile.name,
    }));
  });

  readonly employeeOptions = computed(() => {
    const employees = this.formFacade.formOptions()?.employees ?? [];
    return employees.map((employee) => ({
      value: employee.id,
      label: employee.name,
    }));
  });

  constructor() {
    effect(() => {
      const initial = this.initialValue();
      if (!initial) {
        return;
      }

      this.costCenterForm.patchValue({
        code: initial.code,
        invoice_profile_id: initial.invoice_profile_id,
        name: initial.name,
        budget: initial.budget,
        amount: initial.amount,
        heads: initial.heads.map((head) => head.id),
        employees: initial.employees.map((employee) => employee.id),
      });
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    this.formFacade.loadFormOptions();
  }

  get isFormValid(): boolean {
    return this.costCenterForm.valid;
  }

  submit(): void {
    if (this.costCenterForm.invalid) {
      this.costCenterForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.save.emit(this.costCenterForm.getRawValue() as CostCenterPayload);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.costCenterForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.costCenterForm.get(fieldName);
    if (!field?.errors || !field.touched) {
      return '';
    }

    if (field.errors['required']) {
      return this.translate.instant('FIELD_REQUIRED');
    }
    if (field.errors['minlength']) {
      return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
    }
    if (field.errors['maxlength']) {
      return `Maximum ${field.errors['maxlength'].requiredLength} characters allowed`;
    }
    if (field.errors['min']) {
      return `Minimum value is ${field.errors['min'].min}`;
    }

    return 'Invalid value';
  }
}
