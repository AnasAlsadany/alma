import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  input,
  output,
  inject,
  effect,
  signal,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import {
  VENDOR_SERVICE_TYPE_OPTIONS,
  type Vendor,
  type VendorFormValue,
} from '../../models/vendor.model';
import { ContentControlApiService } from '../../../services/content-control-api.service';
import type { VendorServiceDetails } from '../../../models/content-control.models';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import type { SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';

export type VendorFormMode = 'add' | 'edit';

@Component({
  selector: 'app-vendor-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    ToggleInputComponent,
  ],
  templateUrl: './vendor-form.component.html',
  styleUrl: './vendor-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VendorFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly contentControlApi = inject(ContentControlApiService);

  readonly mode = input<VendorFormMode>('add');
  readonly initialValue = input<Vendor | null>(null);
  readonly initialVendorService = input<VendorServiceDetails | null>(null);
  readonly submitting = input(false);

  readonly cancel = output<void>();
  readonly save = output<VendorFormValue>();

  readonly form = signal<FormGroup | null>(null);
  readonly vendorNameOptions = signal<SelectOption[]>([]);
  readonly serviceTypeOptions = signal<SelectOption[]>([...VENDOR_SERVICE_TYPE_OPTIONS]);

  constructor() {
    effect(
      () => {
        const vendorService = this.initialVendorService();
        const mode = this.mode();

        if (mode === 'edit' && vendorService) {
          this.form.set(this.buildFormFromVendorService(vendorService));
        } else {
          this.form.set(this.buildForm(this.initialValue() ?? undefined));
        }
      },
      { allowSignalWrites: true },
    );
  }

  ngOnInit(): void {
    this.loadFormOptions();
  }

  private loadFormOptions(): void {
    this.contentControlApi
      .getVendorServiceOptions()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((response) => {
        const vendors = response?.data?.vendors ?? [];
        this.vendorNameOptions.set(
          vendors.map((vendor) => ({ value: vendor.id, label: vendor.name })),
        );

        const serviceTypes = response?.data?.service_types ?? [];
        if (serviceTypes.length > 0) {
          this.serviceTypeOptions.set(
            serviceTypes.map((st) => ({ value: st.value, label: st.label })),
          );
        }
      });
  }

  private buildForm(initial?: Vendor): FormGroup {
    return this.fb.group({
      vendorIds: [[] as number[], [Validators.required]],
      serviceType: [initial?.serviceType ?? '', [Validators.required]],
      isActive: [initial?.isActive ?? true],
      commercialRegistryNumber: [initial?.commercialRegistryNumber ?? ''],
      vatNumber: [initial?.vatNumber ?? ''],
      primaryPersonName: [initial?.primaryPersonName ?? ''],
      designation: [initial?.designation ?? ''],
      email: [initial?.email ?? '', [Validators.email]],
      phoneNumber: [initial?.phoneNumber ?? ''],
      country: [initial?.country ?? ''],
      city: [initial?.city ?? ''],
      officeAddress: [initial?.officeAddress ?? ''],
      apiKey: [initial?.apiKey ?? ''],
      apiSecret: [initial?.apiSecret ?? ''],
      endpointUrl: [initial?.endpointUrl ?? ''],
      technicalDocumentationLink: [initial?.technicalDocumentationLink ?? ''],
      bankName: [initial?.bankName ?? ''],
      swiftBicCode: [initial?.swiftBicCode ?? ''],
      currency: [initial?.currency ?? ''],
    });
  }

  private buildFormFromVendorService(details: VendorServiceDetails): FormGroup {
    return this.fb.group({
      vendorIds: [[details.vendorId], [Validators.required]],
      serviceType: [details.serviceType, [Validators.required]],
      isActive: [details.isActive],
      commercialRegistryNumber: [''],
      vatNumber: [''],
      primaryPersonName: [''],
      designation: [''],
      email: ['', [Validators.email]],
      phoneNumber: [''],
      country: [''],
      city: [''],
      officeAddress: [''],
      apiKey: [''],
      apiSecret: [''],
      endpointUrl: [''],
      technicalDocumentationLink: [''],
      bankName: [''],
      swiftBicCode: [''],
      currency: [''],
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onSubmit(): void {
    const g = this.form();
    if (!g || g.invalid) {
      g?.markAllAsTouched();
      return;
    }

    const raw = g.getRawValue() as Record<string, unknown>;
    const vendorIds = Array.isArray(raw['vendorIds'])
      ? (raw['vendorIds'] as (string | number)[]).map((id) => Number(id))
      : [];

    const vendorName = vendorIds
      .map((id) => this.vendorNameOptions().find((opt) => Number(opt.value) === id)?.label)
      .filter((label): label is string => !!label)
      .join(', ');

    const value: VendorFormValue = {
      vendorIds,
      vendorName,
      serviceType: String(raw['serviceType'] ?? ''),
      isActive: Boolean(raw['isActive']),
      commercialRegistryNumber: String(raw['commercialRegistryNumber'] ?? ''),
      vatNumber: String(raw['vatNumber'] ?? ''),
      primaryPersonName: String(raw['primaryPersonName'] ?? ''),
      designation: String(raw['designation'] ?? ''),
      email: String(raw['email'] ?? ''),
      phoneNumber: String(raw['phoneNumber'] ?? ''),
      country: String(raw['country'] ?? ''),
      city: String(raw['city'] ?? ''),
      officeAddress: String(raw['officeAddress'] ?? ''),
      apiKey: String(raw['apiKey'] ?? ''),
      apiSecret: String(raw['apiSecret'] ?? ''),
      endpointUrl: String(raw['endpointUrl'] ?? ''),
      technicalDocumentationLink: String(raw['technicalDocumentationLink'] ?? ''),
      bankName: String(raw['bankName'] ?? ''),
      swiftBicCode: String(raw['swiftBicCode'] ?? ''),
      currency: String(raw['currency'] ?? ''),
    };

    this.save.emit(value);
  }
}
