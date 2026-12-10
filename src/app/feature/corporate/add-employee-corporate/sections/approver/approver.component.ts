import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ChangeDetectionStrategy, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray, AbstractControl, ValidationErrors } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';
import { CheckboxInputComponent } from '../../../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { SnackbarService } from '../../../../../shared/components/snackbar';
import {
  EmployeeService,
  EmployeeSelectOption,
  mapEmployeeSelectOptionsToSelectOptions,
} from '../../../services/employee.service';
import { AuthService } from '../../../../Auth/auth.service';
import {
  EmployeeApproverFor,
  EmployeeApproverTripType,
  normalizeApproverFor,
  normalizeApproverTripType,
} from '../../../models/employee.enums';

export interface ApproverData {
  canBeApprover: boolean;
  isApproverRequired: boolean;
  approvers: {
    employeeApproverId?: number;
    tripType: string;
    approvalFor: string;
    approver: string | number;
    delegateApprover?: string | number;
    approverName?: string;
    delegateApproverName?: string;
    workEmail: string;
    level: string | number;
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
export class ApproverComponent implements OnInit, OnChanges, OnDestroy {
  private destroy$ = new Subject<void>();
  private employeeEmailById = new Map<number, string>();
  @Input() initialData: ApproverData | null = null;
  @Input() isEditMode: boolean = false;
  @Input() excludeEmployeeId?: string | number;
  @Output() dataChange = new EventEmitter<ApproverData>();
  @Output() validityChange = new EventEmitter<boolean>();

  approverForm: FormGroup;
  modalForm: FormGroup;
  showAddApproverModal: boolean = false;
  editingIndex: number | null = null;
  loadingEmployees = false;
  deletingApproverIndex: number | null = null;

  tripTypeOptions: SelectOption[] = [];
  approvalForOptions: SelectOption[] = [];

  approverOptions: SelectOption[] = [];
  delegateApproverOptions: SelectOption[] = [
    { label: 'Select delegate approver', value: '' }
  ];

  levelOptions: SelectOption[] = [
    { label: 'Level 1', value: 1 },
    { label: 'Level 2', value: 2 },
    { label: 'Level 3', value: 3 }
  ];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private authService: AuthService,
    private translate: TranslateService,
    private snackbarService: SnackbarService,
    private cdr: ChangeDetectorRef
  ) {
    this.approverForm = this.createForm();
    this.modalForm = this.createModalForm();
  }

  ngOnInit(): void {
    this.buildApproverSelectOptions();
    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.buildApproverSelectOptions());

    this.loadEmployees();

    if (this.initialData) {
      this.patchApproverForm(this.initialData);
    } else {
      this.syncCanBeApproverControlState();
    }

    this.modalForm.get('approver')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((approverId) => this.onApproverSelected(approverId));

    this.approverForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.dataChange.emit(this.getFormData());
        this.validityChange.emit(this.approverForm.valid);
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    
    if (changes['initialData']?.currentValue && changes['initialData'].firstChange) {
      this.patchApproverForm(changes['initialData'].currentValue as ApproverData);
    }
    if (changes['isEditMode']) {
      this.syncCanBeApproverControlState();
    }
  }

  public patchFormWithData(data: ApproverData): void {
    this.initialData = data;
    this.patchApproverForm(data);
  }

  private patchApproverForm(data: ApproverData): void {
    this.approverForm.patchValue({
      canBeApprover: data.canBeApprover ?? false,
      isApproverRequired: data.isApproverRequired,
    });
    this.syncCanBeApproverControlState();

    const approversArray = this.approverForm.get('approvers') as FormArray;
    approversArray.clear();

    (data.approvers ?? []).forEach((approver) => {
      approversArray.push(this.createApproverFormGroup(approver));
    });

    this.dataChange.emit(this.getFormData());
    this.validityChange.emit(this.approverForm.valid);
    this.cdr.markForCheck();
  }

  private buildApproverSelectOptions(): void {
    this.tripTypeOptions = [
      {
        value: EmployeeApproverTripType.OneWay,
        label: this.translate.instant('MENU.CORPORATE.TRIP_TYPE_ONE_WAY'),
      },
      {
        value: EmployeeApproverTripType.Return,
        label: this.translate.instant('MENU.CORPORATE.TRIP_TYPE_RETURN'),
      },
    ];

    this.approvalForOptions = [
      {
        value: EmployeeApproverFor.AllBookings,
        label: this.translate.instant('MENU.CORPORATE.APPROVAL_FOR_ALL_BOOKINGS'),
      },
      {
        value: EmployeeApproverFor.SingleBooking,
        label: this.translate.instant('MENU.CORPORATE.APPROVAL_FOR_SINGLE_BOOKING'),
      },
      {
        value: EmployeeApproverFor.AdminPolicy,
        label: this.translate.instant('MENU.CORPORATE.APPROVAL_FOR_ADMIN_POLICY'),
      },
    ];

    this.cdr.markForCheck();
  }

  private loadEmployees(): void {
    this.loadingEmployees = true;

    this.employeeService
      .getApproverEmployeesForSelect(100)
      .pipe(takeUntil(this.destroy$))
      .subscribe((employees) => {
        this.applyEmployeeOptions(employees);
      });
  }

  
  get canEditCanBeApprover(): boolean {
    if (!this.isEditMode) {
      return true;
    }
    const role = this.authService.getCurrentUser()?.role;
    return role === 'corporate_admin' || role === 'super_admin';
  }

  private syncCanBeApproverControlState(): void {
    const control = this.approverForm.get('canBeApprover');
    if (!control) {
      return;
    }
    if (this.canEditCanBeApprover) {
      control.enable({ emitEvent: false });
    } else {
      control.disable({ emitEvent: false });
    }
  }

  private applyEmployeeOptions(employees: EmployeeSelectOption[]): void {
    const filteredEmployees = employees.filter(
      (employee) =>
        !this.excludeEmployeeId || employee.id !== Number(this.excludeEmployeeId)
    );

    this.employeeEmailById.clear();
    filteredEmployees.forEach((employee) => {
      if (employee.email) {
        this.employeeEmailById.set(employee.id, employee.email);
      }
    });

    const nameById = this.getApproverNameById();
    const selectedApproverIds = this.getSelectedApproverIds();
    const selectedDelegateIds = this.getSelectedDelegateIds();
    const employeeOptions = this.buildEmployeeOptions(
      filteredEmployees,
      selectedApproverIds,
      nameById
    );

    this.approverOptions = employeeOptions;
    this.delegateApproverOptions = [
      { label: 'Select delegate approver', value: '' },
      ...this.buildEmployeeOptions(filteredEmployees, selectedDelegateIds, nameById),
    ];
    this.loadingEmployees = false;
    this.cdr.detectChanges();
  }

  private getSelectedApproverIds(): Array<string | number> {
    return (this.initialData?.approvers ?? [])
      .map((approver) => approver.approver)
      .filter((id): id is string | number => id != null && id !== '');
  }

  private getSelectedDelegateIds(): Array<string | number> {
    return (this.initialData?.approvers ?? [])
      .map((approver) => approver.delegateApprover)
      .filter((id): id is string | number => id != null && id !== '');
  }

  private buildEmployeeOptions(
    employees: EmployeeSelectOption[],
    extraIds: Array<string | number>,
    nameById?: Map<string | number, string>
  ): SelectOption[] {
    const options = mapEmployeeSelectOptionsToSelectOptions(employees);

    extraIds.forEach((id) => {
      if (!options.some((option) => String(option.value) === String(id))) {
        const label = nameById?.get(id) ?? nameById?.get(String(id)) ?? `Employee #${id}`;
        options.push({ value: id, label });
      }
    });

    return options;
  }

  private getApproverNameById(): Map<string | number, string> {
    const nameById = new Map<string | number, string>();

    (this.initialData?.approvers ?? []).forEach((approver) => {
      if (approver.approver != null && approver.approver !== '' && approver.approverName) {
        nameById.set(approver.approver, approver.approverName);
        nameById.set(String(approver.approver), approver.approverName);
      }
      if (
        approver.delegateApprover != null &&
        approver.delegateApprover !== '' &&
        approver.delegateApproverName
      ) {
        nameById.set(approver.delegateApprover, approver.delegateApproverName);
        nameById.set(String(approver.delegateApprover), approver.delegateApproverName);
      }
    });

    return nameById;
  }

  private onApproverSelected(approverId: string | number): void {
    const email = this.employeeEmailById.get(Number(approverId));
    if (email) {
      this.modalForm.patchValue({ workEmail: email }, { emitEvent: false });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      canBeApprover: [false],
      isApproverRequired: [false],
      approvers: this.fb.array([])
    });
  }

  private createModalForm(): FormGroup {
    return this.fb.group({
      tripType: ['', Validators.required],
      approvalFor: [EmployeeApproverFor.AllBookings, Validators.required],
      approver: [''],
      delegateApprover: [''],
      workEmail: [''],
      level: [1],
      applicableFlightTypes: this.fb.group({
        shortHaul: [false],
        longHaul: [false],
      }, { validators: this.atLeastOneFlightType })
    });
  }

  private createApproverFormGroup(data?: any): FormGroup {
    return this.fb.group({
      employeeApproverId: [data?.employeeApproverId ?? null],
      tripType: [data?.tripType ? normalizeApproverTripType(data.tripType) : ''],
      approvalFor: [
        data?.approvalFor
          ? normalizeApproverFor(data.approvalFor)
          : EmployeeApproverFor.AllBookings,
      ],
      approver: [data?.approver || ''],
      delegateApprover: [data?.delegateApprover || ''],
      workEmail: [data?.workEmail || ''],
      level: [data?.level ?? 1],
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
    const raw = this.approverForm.getRawValue();
    return {
      canBeApprover: !!raw.canBeApprover,
      isApproverRequired: !!raw.isApproverRequired,
      approvers: raw.approvers ?? [],
    };
  }

  isFormValid(): boolean {
    return this.approverForm.valid;
  }

  
  public markAllFieldsAsTouched(): void {
    this.approverForm.markAllAsTouched();
    this.modalForm.markAllAsTouched();
  }

  onToggleChange(value: boolean): void {
    this.approverForm.patchValue({ isApproverRequired: value });
    if (!value) {
      
      const approversArray = this.approverForm.get('approvers') as FormArray;
      approversArray.clear();
    }
  }

  onCanBeApproverChange(value: boolean): void {
    if (!this.canEditCanBeApprover) {
      return;
    }
    this.approverForm.patchValue({ canBeApprover: value });
  }

  onAddApprover(): void {
    this.editingIndex = null;
    this.modalForm.reset();
    this.modalForm.patchValue({
      approvalFor: EmployeeApproverFor.AllBookings,
      level: 1,
      applicableFlightTypes: { shortHaul: false, longHaul: false },
    });
    this.showAddApproverModal = true;
    this.loadEmployees();
    this.cdr.markForCheck();
  }

  onCloseModal(): void {
    this.showAddApproverModal = false;
    this.editingIndex = null;
    this.cdr.markForCheck();
  }

  private atLeastOneFlightType(group: AbstractControl): ValidationErrors | null {
    const shortHaul = !!group.get('shortHaul')?.value;
    const longHaul = !!group.get('longHaul')?.value;
    return shortHaul || longHaul ? null : { flightTypeRequired: true };
  }

  onSaveApprover(): void {
    if (!this.modalForm.valid) {
      this.modalForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const approversArray = this.approverForm.get('approvers') as FormArray;

    if (this.editingIndex !== null) {
      const existingGroup = approversArray.at(this.editingIndex) as FormGroup;
      existingGroup.patchValue({
        ...this.modalForm.value,
        employeeApproverId: existingGroup.get('employeeApproverId')?.value,
      });
    } else {
      approversArray.push(this.createApproverFormGroup(this.modalForm.value));
    }

    this.showAddApproverModal = false;
    this.editingIndex = null;
    this.dataChange.emit(this.approverForm.value);
    this.validityChange.emit(this.approverForm.valid);
    this.cdr.markForCheck();
  }

  removeApprover(index: number, event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();

    const approversArray = this.approverForm.get('approvers') as FormArray;
    const approverGroup = approversArray.at(index);
    const employeeApproverId = Number(approverGroup.get('employeeApproverId')?.value);

    const removeFromForm = () => {
      approversArray.removeAt(index);
      this.deletingApproverIndex = null;
      this.dataChange.emit(this.approverForm.value);
      this.validityChange.emit(this.approverForm.valid);
      this.cdr.markForCheck();
    };

    if (this.isEditMode && Number.isFinite(employeeApproverId) && employeeApproverId > 0) {
      this.deletingApproverIndex = index;
      this.cdr.markForCheck();

      this.employeeService
        .deleteEmployeeApprover(employeeApproverId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snackbarService.success('Approver deleted successfully');
            removeFromForm();
          },
          error: (error: { error?: { message?: string } }) => {
            this.deletingApproverIndex = null;
            this.snackbarService.error(
              error?.error?.message || 'Failed to delete approver'
            );
            this.cdr.markForCheck();
          },
        });
      return;
    }

    removeFromForm();
  }

  editApprover(index: number, event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();

    this.editingIndex = index;
    const approverGroup = this.approversArray.at(index) as FormGroup;
    const approverData = approverGroup.getRawValue();

    this.modalForm.reset();
    this.modalForm.patchValue({
      tripType: approverData.tripType,
      approvalFor: approverData.approvalFor,
      approver: approverData.approver,
      delegateApprover: approverData.delegateApprover,
      workEmail: approverData.workEmail,
      level: approverData.level,
    });
    this.modalForm.get('applicableFlightTypes')?.patchValue(
      approverData.applicableFlightTypes ?? { shortHaul: false, longHaul: false }
    );

    this.showAddApproverModal = true;
    this.loadEmployees();
    this.cdr.markForCheck();
  }

  getApproverFormGroup(index: number): FormGroup {
    return this.approversArray.at(index) as FormGroup;
  }

  getApproverLevel(levelValue: string | number): string {
    const levelOption = this.levelOptions.find(
      (option) => String(option.value) === String(levelValue)
    );
    return levelOption ? levelOption.label : `Level ${levelValue}`;
  }

  getApproverName(approverValue: string | number): string {
    const approverOption = this.approverOptions.find(
      (option) => String(option.value) === String(approverValue)
    );
    return approverOption ? approverOption.label : 'Unknown Approver';
  }

  getModalTitle(): string {
    return this.editingIndex !== null
      ? 'MENU.CORPORATE.EDIT_APPROVER'
      : 'MENU.CORPORATE.ADD_APPROVER';
  }

  getModalDescription(): string {
    return this.editingIndex !== null
      ? 'Update approver information and settings'
      : 'An approver is required for employee bookings';
  }
}
