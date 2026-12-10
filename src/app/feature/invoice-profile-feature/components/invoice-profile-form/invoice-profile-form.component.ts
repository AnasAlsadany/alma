import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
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
import type { InvoiceProfile, InvoiceProfileFormMode, InvoiceProfileFormValue } from '../../services/models';
import { INVOICE_PROFILE_CURRENCY_OPTIONS } from '../../services/models';
import { InvoiceProfileFormFacade } from '../../services/store/facade';

@Component({
  selector: 'app-invoice-profile-form',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './invoice-profile-form.component.html',
  styleUrl: './invoice-profile-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceProfileFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly formFacade = inject(InvoiceProfileFormFacade);

  readonly mode = input<InvoiceProfileFormMode>('add');
  readonly initialValue = input<InvoiceProfile | null>(null);

  readonly save = output<InvoiceProfileFormValue>();
  readonly cancel = output<void>();

  readonly logoFileInput = viewChild<ElementRef<HTMLInputElement>>('logoFileInput');

  readonly selectedLogo = signal<File | null>(null);
  readonly logoPreviewUrl = signal('');
  readonly isDragOver = signal(false);
  readonly showDefaultLogo = signal(true);
  readonly removeLogoFlag = signal(false);

  readonly currencyOptions: SelectOption[] = [...INVOICE_PROFILE_CURRENCY_OPTIONS];

  readonly countryOptions = computed<SelectOption[]>(() =>
    this.formFacade.countries().map((country) => ({
      value: country.id,
      label: country.name,
    })),
  );

  readonly invoiceForm: FormGroup = this.fb.group({
    display_name: ['', [Validators.required]],
    billing_entity_name: ['', [Validators.required]],
    billing_address: ['', [Validators.required]],
    address_display_name: ['', [Validators.required]],
    country_id: [{ value: '', disabled: true }, [Validators.required]],
    city: ['', [Validators.required]],
    billing_entity_code: ['', [Validators.required]],
    currency: ['', [Validators.required]],
    commercial_registry_number: ['', [Validators.required]],
    vat_number: ['', [Validators.required]],
    tax_description: ['', [Validators.required]],
    contact_first_name: ['', [Validators.required]],
    contact_last_name: ['', [Validators.required]],
    contact_work_email: ['', [Validators.required, Validators.email]],
  });

  private readonly maxFileSize = 12 * 1024 * 1024;

  constructor() {
    effect(() => {
      const countryControl = this.invoiceForm.get('country_id');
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

      this.invoiceForm.patchValue({
        display_name: initial.display_name,
        billing_entity_name: initial.billing_entity_name,
        billing_address: initial.billing_address,
        address_display_name: initial.address_display_name,
        country_id: initial.country_id,
        city: initial.city,
        billing_entity_code: initial.billing_entity_code,
        currency: initial.currency,
        commercial_registry_number: initial.commercial_registry_number,
        vat_number: initial.vat_number,
        tax_description: initial.tax_description,
        contact_first_name: initial.contact_first_name,
        contact_last_name: initial.contact_last_name,
        contact_work_email: initial.contact_work_email,
      });

      this.applyLogoState(initial);
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    this.formFacade.loadCountries();
  }

  private applyLogoState(initial: InvoiceProfile): void {
    this.selectedLogo.set(null);
    this.removeLogoFlag.set(false);
    this.logoPreviewUrl.set(
      typeof initial.logo_url === 'string' ? initial.logo_url : '',
    );
    this.showDefaultLogo.set(initial.show_default_logo);
  }

  get isFormValid(): boolean {
    return this.invoiceForm.valid;
  }

  triggerLogoUpload(): void {
    this.logoFileInput()?.nativeElement.click();
  }

  onLogoFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.files?.length) {
      this.handleLogoFile(target.files[0]);
    }
    target.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);

    const files = event.dataTransfer?.files;
    if (files?.length) {
      this.handleLogoFile(files[0]);
    }
  }

  private handleLogoFile(file: File): void {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    const hasAllowedType = allowedTypes.includes(file.type);
    const hasAllowedExtension = !!extension && allowedExtensions.includes(extension);

    if (!hasAllowedType && !hasAllowedExtension) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WEBP)');
      return;
    }

    if (file.size > this.maxFileSize) {
      alert(`File size must be less than ${this.maxFileSize / (1024 * 1024)}MB`);
      return;
    }

    this.selectedLogo.set(file);
    this.removeLogoFlag.set(false);
    const reader = new FileReader();
    reader.onload = (e) => {
      this.logoPreviewUrl.set(e.target?.result as string);
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  removeLogo(): void {
    this.selectedLogo.set(null);
    this.logoPreviewUrl.set('');
    this.removeLogoFlag.set(true);
    const input = this.logoFileInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
    this.cdr.markForCheck();
  }

  submit(): void {
    if (this.invoiceForm.invalid || this.formFacade.saving()) {
      this.invoiceForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const initial = this.initialValue();

    this.save.emit({
      ...this.invoiceForm.getRawValue(),
      id: initial?.id,
      logo: this.selectedLogo(),
      remove_logo: this.removeLogoFlag(),
      show_default_logo: this.showDefaultLogo(),
      is_default: initial?.is_default ?? false,
    } as InvoiceProfileFormValue);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  getFieldError(fieldName: string): string {
    const field = this.invoiceForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
      if (field.errors['email']) {
        return 'Please enter a valid email address';
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.invoiceForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
