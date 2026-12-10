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
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import type {
  AddressDetailsFormMode,
  AddressDetailsFormValue,
  InvoiceAddress,
} from '../../services/models';
import { InvoiceAddressFormFacade } from '../../services/store/facade';

@Component({
  selector: 'app-address-details-form',
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './address-details-form.component.html',
  styleUrl: './address-details-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressDetailsFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly formFacade = inject(InvoiceAddressFormFacade);

  readonly mode = input<AddressDetailsFormMode>('add');
  readonly initialValue = input<InvoiceAddress | null>(null);

  readonly save = output<AddressDetailsFormValue>();
  readonly cancel = output<void>();

  readonly addressForm: FormGroup = this.fb.group({
    address_display_name: ['', [Validators.required]],
    address: ['', [Validators.required]],
    city: ['', [Validators.required]],
    country_id: [{ value: '', disabled: true }, [Validators.required]],
  });

  readonly countryOptions = computed<SelectOption[]>(() =>
    this.formFacade.countries().map((country) => ({
      value: country.id,
      label: country.name,
    })),
  );

  constructor() {
    effect(() => {
      const countryControl = this.addressForm.get('country_id');
      if (!countryControl) {
        return;
      }

      if (this.formFacade.countriesLoading()) {
        countryControl.disable({ emitEvent: false });
      } else {
        countryControl.enable({ emitEvent: false });
      }
    });

    effect(() => {
      const initial = this.initialValue();
      if (!initial) {
        return;
      }

      this.addressForm.patchValue({
        address_display_name: initial.address_display_name,
        address: initial.address,
        city: initial.city,
        country_id: initial.country_id,
      });
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    this.formFacade.loadCountries();
  }

  get isFormValid(): boolean {
    return this.addressForm.valid;
  }

  submit(): void {
    if (this.addressForm.invalid || this.formFacade.saving()) {
      this.addressForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const initial = this.initialValue();

    this.save.emit({
      ...this.addressForm.getRawValue(),
      id: initial?.id,
      is_default: initial?.is_default ?? false,
    } as AddressDetailsFormValue);
  }

  reset(): void {
    const initial = this.mode() === 'edit' ? this.initialValue() : null;
    this.addressForm.reset({
      address_display_name: initial?.address_display_name ?? '',
      address: initial?.address ?? '',
      city: initial?.city ?? '',
      country_id: initial?.country_id ?? '',
    });
    this.cdr.markForCheck();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  getFieldError(fieldName: string): string {
    const field = this.addressForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.addressForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
