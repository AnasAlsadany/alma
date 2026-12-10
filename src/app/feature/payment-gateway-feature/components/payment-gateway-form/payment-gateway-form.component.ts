import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, type SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { RadioInputComponent, type RadioOption } from 'shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import {
  PaymentGatewayStatus,
  type PaymentGateway,
  type PaymentGatewayFormValue
} from '../../service/payment-gateway-mock-data.service';

export type PaymentGatewayFormMode = 'add' | 'edit';

@Component({
  selector: 'app-payment-gateway-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    InputTextComponent,
    RadioInputComponent,
    SelectInputComponent,
    CustomBtnComponent
  ],
  templateUrl: './payment-gateway-form.component.html',
  styleUrl: './payment-gateway-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaymentGatewayFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly mode = input<PaymentGatewayFormMode>('add');
  readonly initialValue = input<PaymentGateway | null>(null);

  readonly cancel = output<void>();
  readonly save = output<PaymentGatewayFormValue>();

  readonly form = signal(
    this.fb.group({
      paymentGateway: ['', Validators.required],
      gatewayCode: ['', Validators.required],
      paymentMethod: ['Wallet', Validators.required],
      description: ['', Validators.required],
      apiKey: ['', Validators.required],
      secretKey: ['', Validators.required],
      merchantId: ['', Validators.required],
      environment: ['Sandbox', Validators.required],
      callbackUrl: ['', Validators.required],
      transactionFee: [0, Validators.required],
      minimumTransactionFee: [0, Validators.required],
      maximumTransactionFee: [0, Validators.required],
      gatewayDisplayName: ['', Validators.required],
      supportContactName: ['', Validators.required],
      supportContactEmail: ['', [Validators.required, Validators.email]],
      supportCountryCode: ['+966', Validators.required],
      supportContactNumber: ['', Validators.required],
      assignTo: ['all', Validators.required],
      corporate: ['All Corporate', Validators.required],
      status: [PaymentGatewayStatus.Enabled, Validators.required],
      logoName: ['']
    })
  );

  readonly paymentMethodOptions: SelectOption[] = [
    { value: 'Wallet', label: 'Wallet' },
    { value: 'Card', label: 'Card' },
    { value: 'Bank Transfer', label: 'Bank Transfer' }
  ];
  readonly environmentOptions: SelectOption[] = [
    { value: 'Sandbox', label: 'Sandbox' },
    { value: 'Production', label: 'Production' }
  ];
  readonly corporateOptions: SelectOption[] = [
    { value: 'All Corporate', label: 'All Corporate' },
    { value: 'Alma Corporate A', label: 'Alma Corporate A' },
    { value: 'Alma Corporate B', label: 'Alma Corporate B' }
  ];
  readonly statusOptions: SelectOption[] = [
    { value: PaymentGatewayStatus.Enabled, label: PaymentGatewayStatus.Enabled },
    { value: PaymentGatewayStatus.Disabled, label: PaymentGatewayStatus.Disabled }
  ];
  readonly assignToOptions: RadioOption[] = [
    { value: 'all', label: 'All Corporate' },
    { value: 'specific', label: 'Select Specific Corporate' }
  ];

  protected readonly formTitle = signal('PAYMENT_GATEWAY_FORM.ADD_TITLE');
  protected readonly formDescription = signal(
    'PAYMENT_GATEWAY_FORM.SUBTITLE'
  );
  protected readonly selectedFile = signal<File | null>(null);

  constructor() {
    effect(() => {
      this.formTitle.set(
        this.mode() === 'add'
          ? 'PAYMENT_GATEWAY_FORM.ADD_TITLE'
          : 'PAYMENT_GATEWAY_FORM.EDIT_TITLE'
      );
    });

    effect(() => {
      const initial = this.initialValue();
      if (!initial) {
        return;
      }
      this.form().patchValue({
        paymentGateway: initial.paymentGateway,
        gatewayCode: initial.gatewayCode,
        paymentMethod: initial.paymentMethod,
        description: initial.description,
        apiKey: initial.apiKey,
        secretKey: initial.secretKey,
        merchantId: initial.merchantId,
        environment: initial.environment,
        callbackUrl: initial.callbackUrl,
        transactionFee: initial.transactionFee,
        minimumTransactionFee: initial.minimumTransactionFee,
        maximumTransactionFee: initial.maximumTransactionFee,
        gatewayDisplayName: initial.gatewayDisplayName,
        supportContactName: initial.supportContactName,
        supportContactEmail: initial.supportContactEmail,
        supportCountryCode: initial.supportCountryCode,
        supportContactNumber: initial.supportContactNumber,
        assignTo: initial.assignTo,
        corporate: initial.corporate,
        status: initial.status,
        logoName: initial.logoName
      });
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onSave(): void {
    const form = this.form();
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }
    this.save.emit(form.getRawValue() as PaymentGatewayFormValue);
  }

  onFileChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0] ?? null;
    this.selectedFile.set(file);
    this.form().patchValue({ logoName: file?.name ?? '' });
  }

  removeFile(): void {
    this.selectedFile.set(null);
    this.form().patchValue({ logoName: '' });
  }

  getFileName(): string {
    return this.selectedFile()?.name ?? '';
  }

  getFileSize(): string {
    const bytes = this.selectedFile()?.size ?? 0;
    if (!bytes) {
      return '';
    }
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
