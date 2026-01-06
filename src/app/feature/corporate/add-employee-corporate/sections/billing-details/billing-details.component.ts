import { Component, Input, Output, EventEmitter, OnInit, ViewChild, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';

export interface BillingDetailsData {
  billingEntity: string;
  costCenter: string;
}

@Component({
  selector: 'app-billing-details',
  standalone: true,
  imports: [
    CommonModule,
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

  billingEntityOptions = [
    { label: 'Finance Department', value: 'finance' },
    { label: 'HR Department', value: 'hr' },
    { label: 'IT Department', value: 'it' },
    { label: 'Operations', value: 'operations' },
    { label: 'Marketing', value: 'marketing' },
    { label: 'Sales', value: 'sales' }
  ];

  costCenterOptions = [
    { label: 'CC001 - Executive', value: 'CC001' },
    { label: 'CC002 - Management', value: 'CC002' },
    { label: 'CC003 - Operations', value: 'CC003' },
    { label: 'CC004 - Support', value: 'CC004' },
    { label: 'CC005 - Development', value: 'CC005' }
  ];

  constructor(private fb: FormBuilder) {
    this.billingDetailsForm = this.createForm();
  }

  ngOnInit(): void {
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

  // Public method to mark all fields as touched for validation display
  public markAllFieldsAsTouched(): void {
    this.billingDetailsForm.markAllAsTouched();

    // Manually mark select inputs as touched
    if (this.billingEntitySelect) {
      this.billingEntitySelect.markAsTouched();
    }
    if (this.costCenterSelect) {
      this.costCenterSelect.markAsTouched();
    }
  }
}
