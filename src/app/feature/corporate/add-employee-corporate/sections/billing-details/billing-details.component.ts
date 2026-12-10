import { Component, Input, Output, EventEmitter, OnInit, ViewChild, ChangeDetectionStrategy, OnDestroy, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { CostCenterService } from '../../../cost-center/services/api/cost-center.service';
import { InvoiceProfileService } from '../../../../invoice-profile-feature/services/api/invoice-profile.service';

export interface BillingDetailsData {
  billingEntity: string;
  costCenter: string | number;
}

@Component({
  selector: 'app-billing-details',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent
  ],
  templateUrl: './billing-details.component.html',
  styleUrls: ['./billing-details.component.css' , '../../add-employee-corporate.component.css'  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BillingDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: BillingDetailsData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<BillingDetailsData>();
  @Output() validityChange = new EventEmitter<boolean>();

  @ViewChild('billingEntitySelect') billingEntitySelect!: SelectInputComponent;
  @ViewChild('costCenterSelect') costCenterSelect!: SelectInputComponent;

  billingDetailsForm: FormGroup;

  billingEntityOptions = signal<SelectOption[]>([]);
  costCenterOptions = signal<SelectOption[]>([]);

  constructor(
    private fb: FormBuilder,
    private costCenterService: CostCenterService,
    private invoiceProfileService: InvoiceProfileService,
  ) {
    this.billingDetailsForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadBillingEntities();
    this.loadCostCenters();

    if (this.initialData) {
      this.billingDetailsForm.patchValue(this.initialData);
    }

    this.billingDetailsForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.billingDetailsForm.valid);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadBillingEntities(): void {
    this.invoiceProfileService
      .getInvoiceProfiles({ per_page: 100, page: 1 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const profiles = response.data ?? [];
          this.billingEntityOptions.set(
            profiles
              .filter((profile) => !!profile.billing_entity_name)
              .map((profile) => ({
                value: profile.billing_entity_name,
                label: profile.billing_entity_name,
              })),
          );
        },
        error: () => this.billingEntityOptions.set([]),
      });
  }

  private loadCostCenters(): void {
    this.costCenterService
      .getCostCenters({ per_page: 15, search: '', page: 1 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const centers = response.data ?? [];
          this.costCenterOptions.set(
            centers.map((center) => ({
              value: center.id,
              label: center.code ? `${center.code} - ${center.name}` : center.name,
            })),
          );
        },
        error: () => this.costCenterOptions.set([]),
      });
  }

  private createForm(): FormGroup {
    return this.fb.group({
      billingEntity: [''],
      costCenter: ['']
    });
  }

  getFormData(): BillingDetailsData {
    return this.billingDetailsForm.value;
  }

  isFormValid(): boolean {
    return this.billingDetailsForm.valid;
  }

  
  public markAllFieldsAsTouched(): void {
    this.billingDetailsForm.markAllAsTouched();

    
    if (this.billingEntitySelect) {
      this.billingEntitySelect.markAsTouched();
    }
    if (this.costCenterSelect) {
      this.costCenterSelect.markAsTouched();
    }
  }
}
