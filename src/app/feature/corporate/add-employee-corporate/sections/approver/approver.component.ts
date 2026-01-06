import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';
import { CheckboxInputComponent } from '../../../../../shared/components/inputs/checkbox-input/checkbox-input.component';

export interface ApproverData {
  isApproverRequired: boolean;
  approvers: {
    tripType: string;
    approvalFor: string;
    approver: string;
    delegateApprover: string;
    workEmail: string;
    level: string;
    applicableFlightTypes: {
      shortHaul: boolean;
      longHaul: boolean;
    };
  }[];
}

@Component({
  selector: 'app-approver',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    ToggleInputComponent,
    CheckboxInputComponent,

],
  templateUrl: './approver.component.html',
  styleUrls: ['./approver.component.css' , '../../add-employee-corporate.component.css'  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ApproverComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: ApproverData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<ApproverData>();
  @Output() validityChange = new EventEmitter<boolean>();

  approverForm: FormGroup;
  modalForm: FormGroup;
  showAddApproverModal: boolean = false;
  editingIndex: number | null = null;

  // Sample data - in real app, these would come from services
  tripTypeOptions: SelectOption[] = [
    { label: 'Business', value: 'business' },
    { label: 'Economy', value: 'economy' },
    { label: 'First Class', value: 'first_class' }
  ];

  approvalForOptions: SelectOption[] = [
    { label: 'All Bookings', value: 'all_bookings' },
    { label: 'Specific Routes', value: 'specific_routes' },
    { label: 'Budget Limit', value: 'budget_limit' }
  ];

  approverOptions: SelectOption[] = [
    { label: 'Saurabh Juneja', value: 'saurabh_juneja' },
    { label: 'Ahmed Admin', value: 'ahmed_admin' },
    { label: 'Manager 1', value: 'manager_1' }
  ];

  delegateApproverOptions: SelectOption[] = [
    { label: 'Select delegate approver', value: '' },
    { label: 'John Doe', value: 'john_doe' },
    { label: 'Jane Smith', value: 'jane_smith' }
  ];

  levelOptions: SelectOption[] = [
    { label: 'Level 1', value: 'level_1' },
    { label: 'Level 2', value: 'level_2' },
    { label: 'Level 3', value: 'level_3' }
  ];

  constructor(private fb: FormBuilder) {
    this.approverForm = this.createForm();
    this.modalForm = this.createModalForm();
  }

  ngOnInit(): void {
    if (this.initialData) {
      this.approverForm.patchValue({
        isApproverRequired: this.initialData.isApproverRequired
      });

      if (this.initialData.approvers) {
        const approversArray = this.approverForm.get('approvers') as FormArray;
        approversArray.clear();
        this.initialData.approvers.forEach(approver => {
          approversArray.push(this.createApproverFormGroup(approver));
        });
      }
    }

    this.approverForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.approverForm.valid);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      isApproverRequired: [false],
      approvers: this.fb.array([])
    });
  }

  private createModalForm(): FormGroup {
    return this.fb.group({
      tripType: [''],
      approvalFor: ['all_bookings'],
      approver: [''],
      delegateApprover: [''],
      workEmail: [''],
      level: ['level_1'],
      applicableFlightTypes: this.fb.group({
        shortHaul: [false],
        longHaul: [false]
      })
    });
  }

  private createApproverFormGroup(data?: any): FormGroup {
    return this.fb.group({
      tripType: [data?.tripType || ''],
      approvalFor: [data?.approvalFor || 'all_bookings'],
      approver: [data?.approver || ''],
      delegateApprover: [data?.delegateApprover || ''],
      workEmail: [data?.workEmail || ''],
      level: [data?.level || 'level_1'],
      applicableFlightTypes: this.fb.group({
        shortHaul: [data?.applicableFlightTypes?.shortHaul || false],
        longHaul: [data?.applicableFlightTypes?.longHaul || false]
      })
    });
  }

  get approversArray(): FormArray {
    return this.approverForm.get('approvers') as FormArray;
  }

  getFormData(): ApproverData {
    return this.approverForm.value;
  }

  isFormValid(): boolean {
    return this.approverForm.valid;
  }

  // Public method to mark all fields as touched for validation display
  public markAllFieldsAsTouched(): void {
    this.approverForm.markAllAsTouched();
    this.modalForm.markAllAsTouched();
  }

  onToggleChange(value: boolean): void {
    this.approverForm.patchValue({ isApproverRequired: value });
    if (!value) {
      // Clear approvers when toggle is off
      const approversArray = this.approverForm.get('approvers') as FormArray;
      approversArray.clear();
    }
  }

  onAddApprover(): void {
    this.editingIndex = null;
    this.modalForm.reset();
    this.modalForm.patchValue({
      approvalFor: 'all_bookings',
      level: 'level_1'
    });
    this.showAddApproverModal = true;
  }

  onCloseModal(): void {
    this.showAddApproverModal = false;
    this.editingIndex = null;
  }

  onSaveApprover(): void {
    if (this.modalForm.valid) {
      const approversArray = this.approverForm.get('approvers') as FormArray;

      if (this.editingIndex !== null) {
        // Update existing approver
        approversArray.at(this.editingIndex).patchValue(this.modalForm.value);
      } else {
        // Add new approver
        approversArray.push(this.createApproverFormGroup(this.modalForm.value));
      }

      this.showAddApproverModal = false;
      this.editingIndex = null;
    }
  }

  removeApprover(index: number): void {
    const approversArray = this.approverForm.get('approvers') as FormArray;
    approversArray.removeAt(index);
  }

  editApprover(index: number): void {
    this.editingIndex = index;
    const approversArray = this.approverForm.get('approvers') as FormArray;
    const approverData = approversArray.at(index).value;

    // Populate the modal form with existing data
    this.modalForm.patchValue(approverData);
    this.showAddApproverModal = true;
  }

  getApproverLevel(levelValue: string): string {
    const levelOption = this.levelOptions.find(option => option.value === levelValue);
    return levelOption ? levelOption.label : 'Level 1';
  }

  getApproverName(approverValue: string): string {
    const approverOption = this.approverOptions.find(option => option.value === approverValue);
    return approverOption ? approverOption.label : 'Unknown Approver';
  }

  getModalTitle(): string {
    return this.editingIndex !== null ? 'Edit Approver' : 'Add Approver';
  }

  getModalDescription(): string {
    return this.editingIndex !== null
      ? 'Update approver information and settings'
      : 'An approver is required for employee bookings';
  }
}
