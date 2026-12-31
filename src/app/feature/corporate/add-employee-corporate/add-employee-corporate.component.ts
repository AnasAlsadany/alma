import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, takeUntil, switchMap, map, catchError, of } from 'rxjs';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { PasswordPopupComponent } from '../../../shared/components/password-popup/password-popup.component';
import { EmployeeService, CreateEmployeeRequest, UpdateEmployeeRequest, Employee, getEmployeeClassificationId, getEmployeeGradeId, mapFormApproversToPayload, mapFormApproversToUpdatePayload, mapApiApproversToForm, extractEmployeeApprovers } from '../services/employee.service';
import type { EmployeeAirlineOption, EmployeePreferenceOption } from '../models/employee-preferences.model';
import { SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';
import { SnackbarService } from '../../../shared/components/snackbar';


import { BasicDetailsComponent, BasicDetailsData } from './sections/basic-details/basic-details.component';
import { IdentityProofComponent, IdentityProofData } from './sections/identity-proof/identity-proof.component';
import { BillingDetailsComponent, BillingDetailsData } from './sections/billing-details/billing-details.component';
import { PolicyComponent, PolicyData } from './sections/policy/policy.component';
import { ApproverComponent, ApproverData } from './sections/approver/approver.component';
import { PreferencesComponent, PreferencesData } from './sections/preferences/preferences.component';
import { FrequentFlyerComponent, FrequentFlyerData } from './sections/frequent-flyer/frequent-flyer.component';
import { VisaComponent, VisaData } from './sections/visa/visa.component';

export interface EmployeeFormData {
  basicDetails: BasicDetailsData;
  identityProof: IdentityProofData;
  billingDetails: BillingDetailsData;
  policy: PolicyData;
  approver: ApproverData;
  preferences: PreferencesData;
  frequentFlyer: FrequentFlyerData;
  visa: VisaData;
}

@Component({
  selector: 'app-add-employee-corporate',
  standalone: true,
  imports: [
    TranslateModule,
    PasswordPopupComponent,
    BasicDetailsComponent,
    IdentityProofComponent,
    BillingDetailsComponent,
    PolicyComponent,
    ApproverComponent,
    PreferencesComponent,
    FrequentFlyerComponent,
    VisaComponent
  ],
  templateUrl: './add-employee-corporate.component.html',
  styleUrls: ['./add-employee-corporate.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddEmployeeCorporateComponent implements OnInit, OnChanges, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() employeeId?: string | number;
  @Input() isEditMode: boolean = false;
  @Input() initialEmployeeData?: any;

  @ViewChild('basicDetailsComponent') basicDetailsComponent!: BasicDetailsComponent;
  @ViewChild('identityProofComponent') identityProofComponent!: IdentityProofComponent;
  @ViewChild('billingDetailsComponent') billingDetailsComponent!: BillingDetailsComponent;
  @ViewChild('policyComponent') policyComponent!: PolicyComponent;
  @ViewChild('approverComponent') approverComponent!: ApproverComponent;
  @ViewChild('preferencesComponent') preferencesComponent!: PreferencesComponent;
  @ViewChild('frequentFlyerComponent') frequentFlyerComponent!: FrequentFlyerComponent;
  @ViewChild('visaComponent') visaComponent!: VisaComponent;

  formData: EmployeeFormData = {
    basicDetails: {
      title: '',
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: new Date(1999, 0, 1),
      mobileNumber: '',
      workEmail: '',
      employeeCode: '',
      branchCode: 'MAIN',
      gender: '',
      nationality: '',
      contractType: '',
      approvedTravelers: ''
    },
    identityProof: {
      identityProofs: [{
        documentType: 'national_id',
        name: '',
        documentNumber: '',
        expiryDate: new Date(1999, 0, 1),
        issueDate: new Date(1999, 0, 1),
        saudiNational: false
      }]
    },
    billingDetails: {
      billingEntity: '',
      costCenter: ''
    },
    policy: {
      travelPolicy: '',
      classification: '',
      grade: '',
      role: '',
      canBookForOthers: false,
      doNotSendInvitation: false
    },
    approver: {
      canBeApprover: false,
      isApproverRequired: false,
      approvers: []
    },
    preferences: {
      seatPreferences: '',
      meal: ''
    },
    frequentFlyer: {
      frequentFlyers: [{
        airline: '',
        frequentFlyerNumber: ''
      }]
    },
    visa: {
      visas: [{
        visaType: 'visitor_visa',
        visaNumber: '',
        issueDate: new Date(1999, 0, 1),
        expiryDate: new Date(1999, 0, 1)
      }]
    }
  };

  sectionValidity = signal<{ [key: string]: boolean }>({
    basicDetails: false,
    identityProof: false,
    billingDetails: false,
    policy: false,
    approver: false,
    preferences: false,
    frequentFlyer: false,
    visa: false
  });

  isFormValid = computed<boolean>(() => {
    const validity = this.sectionValidity();
    return validity['basicDetails'] === true && validity['policy'] === true;
  });

  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  showPasswordPopup = signal<boolean>(false);
  employeeDataToCreate = signal<CreateEmployeeRequest | null>(null);
  seatPreferenceOptions = signal<SelectOption[]>([]);
  mealPreferenceOptions = signal<SelectOption[]>([]);
  airlinePreferenceOptions = signal<SelectOption[]>([]);

  constructor(
    private router: Router,
    private employeeService: EmployeeService,
    private snackbarService: SnackbarService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadPreferenceOptions();
    if (this.isEditMode) {
      if (this.initialEmployeeData) {

        this.populateFormWithEmployeeData(this.initialEmployeeData);
      } else if (this.employeeId) {

        this.loadEmployeeData();
      }
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialEmployeeData'] && this.initialEmployeeData && this.isEditMode) {
      this.populateFormWithEmployeeData(this.initialEmployeeData);
    }
  }

  private loadEmployeeData(): void {
    this.loading.set(true);
    this.employeeService.getEmployeeDetails(Number(this.employeeId!))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (employee) => {
          this.populateFormWithEmployeeData(employee);
          this.loading.set(false);
        },
        error: (error: any) => {
          this.snackbarService.error(error.error?.message || 'Failed to load employee data');
          this.loading.set(false);
        }
      });
  }

  private populateFormWithEmployeeData(employeeData?: Employee): void {
    const data = employeeData || this.initialEmployeeData;

    if (!data) {
      return;
    }


    const staffProfile = data.staff_profile;

    const basicDetails = {
      title: staffProfile?.title_id?.toString() || '',
      firstName: staffProfile?.first_name || '',
      middleName: staffProfile?.middle_name || '',
      lastName: staffProfile?.last_name || '',
      dateOfBirth: staffProfile?.date_of_birth ? new Date(staffProfile.date_of_birth) : new Date(1999, 0, 1),
      mobileNumber: data.phone_number || '',
      workEmail: data.email || '',
      employeeCode: staffProfile?.employee_code || '',
      branchCode: staffProfile?.branch_code || 'MAIN',
      gender: staffProfile?.gender || '',
      nationality: data.nationality || staffProfile?.nationality || 'Saudi Arabia',
      contractType: staffProfile?.contract_type || data.contract_type || '',
      approvedTravelers:
        staffProfile?.approved_travelers || data.approved_travelers || ''
    };

    const identityProof = {
      identityProofs: [{
        documentType: staffProfile?.identity || 'passport',
        name: staffProfile?.identity_name || `${staffProfile?.first_name} ${staffProfile?.last_name}`.trim(),
        documentNumber: staffProfile?.passport_number || '',
        expiryDate: staffProfile?.passport_expiry_date ? new Date(staffProfile.passport_expiry_date) : new Date(2030, 0, 1),
        issueDate: staffProfile?.issue_date ? new Date(staffProfile.issue_date) : new Date(2020, 0, 1),
        saudiNational: staffProfile?.saudi_national === true,

        nationalIdName: staffProfile?.national_name || '',
        nationalIdNumber: staffProfile?.national_number || '',
        nationalIdExpiryDate: staffProfile?.national_expiry_date ? new Date(staffProfile.national_expiry_date) : new Date(2030, 0, 1),
        nationalIdIssueDate: staffProfile?.national_issue_date ? new Date(staffProfile.national_issue_date) : new Date(2020, 0, 1),

        iqamaName: staffProfile?.iqama_name || '',
        iqamaNumber: staffProfile?.iqama_number || '',
        iqamaExpiryDate: staffProfile?.iqama_expiry_date ? new Date(staffProfile.iqama_expiry_date) : new Date(2030, 0, 1),
        iqamaIssueDate: staffProfile?.iqama_issue_date ? new Date(staffProfile.iqama_issue_date) : new Date(2020, 0, 1)
      }]
    };

    this.formData = {
      basicDetails: basicDetails,
      identityProof: identityProof,
      billingDetails: {
        billingEntity: this.resolveBillingEntityName(data),
        costCenter:
          data.cost_center_id ??
          (typeof data.cost_center === 'object' && data.cost_center
            ? data.cost_center.id
            : '') ??
          (typeof data.billing_entity === 'object' &&
          data.billing_entity?.cost_center
            ? data.billing_entity.cost_center.id
            : '') ??
          '',
      },
      policy: {
        travelPolicy: this.resolveTravelPolicyFormValue(data),
        classification: getEmployeeClassificationId(data)?.toString() ?? '',
        grade: getEmployeeGradeId(data)?.toString() ?? '',
        role: staffProfile?.role_id?.toString() || '',
        canBookForOthers: false,
        doNotSendInvitation: false
      },
      approver: {
        canBeApprover: !!data.can_be_approver,
        isApproverRequired:
          data.is_approver_required ?? extractEmployeeApprovers(data as unknown as Record<string, unknown>).length > 0,
        approvers: mapApiApproversToForm(
          data.approvers ?? data.employee_approvers ?? extractEmployeeApprovers(data as unknown as Record<string, unknown>)
        ),
      },
      preferences: {
        seatPreferences:
          data.staff_profile?.seat_preference ?? data.seat_preference ?? '',
        meal: data.staff_profile?.meal_preference ?? data.meal_preference ?? '',
      },
      frequentFlyer: {
        frequentFlyers: this.mapFrequentFlyersToForm(data),
      },
      visa: {
        visas: [{
          visaType: '',
          visaNumber: '',
          issueDate: new Date(1999, 0, 1),
          expiryDate: new Date(1999, 0, 1)
        }]
      }
    };


    this.cdr.markForCheck();
    setTimeout(() => {
      this.forcePatchChildComponents();
      this.cdr.markForCheck();
    }, 500);
  }

  onBasicDetailsChange(data: BasicDetailsData): void {
    this.formData.basicDetails = data;
  }

  onIdentityProofChange(data: IdentityProofData): void {
    this.formData.identityProof = data;
  }

  onBillingDetailsChange(data: BillingDetailsData): void {
    this.formData.billingDetails = data;
  }

  onPolicyChange(data: PolicyData): void {
    this.formData.policy = data;
  }

  onApproverChange(data: ApproverData): void {
    this.formData.approver = data;
  }

  onPreferencesChange(data: PreferencesData): void {
    this.formData.preferences = data;
  }

  onFrequentFlyerChange(data: FrequentFlyerData): void {
    this.formData.frequentFlyer = data;
  }

  onVisaChange(data: VisaData): void {
    this.formData.visa = data;
  }

  onSectionValidityChange(section: string, isValid: boolean): void {
    this.sectionValidity.update(validity => ({
      ...validity,
      [section]: isValid
    }));
  }

  public onSubmit(): void {
    if (!this.isFormValid()) {

      if (this.basicDetailsComponent) {
        this.basicDetailsComponent.markAllFieldsAsTouched();
      }
      if (this.identityProofComponent) {
        this.identityProofComponent.markAllFieldsAsTouched();
      }
      if (this.policyComponent) {
        this.policyComponent.markAllFieldsAsTouched();
      }
      return;
    }

    if (this.frequentFlyerComponent && !this.frequentFlyerComponent.isFormValid()) {
      this.frequentFlyerComponent.markAllFieldsAsTouched();
      return;
    }

    if (this.isEditMode && this.employeeId) {
      const updateData = this.prepareEmployeeData() as UpdateEmployeeRequest;
      this.updateEmployee(updateData);
    } else {

      this.employeeDataToCreate.set(this.prepareEmployeeData() as CreateEmployeeRequest);
      this.showPasswordPopup.set(true);
    }
  }

  private prepareEmployeeData(): CreateEmployeeRequest | UpdateEmployeeRequest {
    this.syncPreferenceSectionsFromChildren();

    const data = {

      name: `${this.formData.basicDetails.firstName} ${this.formData.basicDetails.lastName}`.trim(),
      email: this.formData.basicDetails.workEmail,
      password: '', // Will be set from password popup
      role: 'employee', // Default role for employees


      first_name: this.formData.basicDetails.firstName,
      last_name: this.formData.basicDetails.lastName,
      employee_code: this.formData.basicDetails.employeeCode,
      branch_code: this.formData.basicDetails.branchCode,
      phone_number: this.formData.basicDetails.mobileNumber,
      gender: this.formData.basicDetails.gender || 'male',
      date_of_birth: this.formData.basicDetails.dateOfBirth instanceof Date
        ? this.formData.basicDetails.dateOfBirth.toISOString().split('T')[0]
        : this.formData.basicDetails.dateOfBirth || '',
      identity: 'passport', // Default identity type
      identity_name: this.formData.identityProof.identityProofs[0]?.name || '',
      passport_number: this.formData.identityProof.identityProofs[0]?.documentNumber || '',
      passport_expiry_date: this.formData.identityProof.identityProofs[0]?.expiryDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.expiryDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.expiryDate || '',
      passport_name: this.formData.identityProof.identityProofs[0]?.name || '',
      passport_country_id: null,
      issue_date: this.formData.identityProof.identityProofs[0]?.issueDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.issueDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.issueDate || '',

      national_name: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdName || '') : '',
      national_number: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdNumber || '') : '',
      national_expiry_date: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdExpiryDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.nationalIdExpiryDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.nationalIdExpiryDate || '') : '',
      national_issue_date: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdIssueDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.nationalIdIssueDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.nationalIdIssueDate || '') : '',

      iqama_name: this.formData.basicDetails.nationality !== 'Saudi Arabia' && this.formData.basicDetails.nationality ? (this.formData.identityProof.identityProofs[0]?.iqamaName || '') : '',
      iqama_number: this.formData.basicDetails.nationality !== 'Saudi Arabia' && this.formData.basicDetails.nationality ? (this.formData.identityProof.identityProofs[0]?.iqamaNumber || '') : '',
      iqama_expiry_date: this.formData.basicDetails.nationality !== 'Saudi Arabia' && this.formData.basicDetails.nationality ? (this.formData.identityProof.identityProofs[0]?.iqamaExpiryDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.iqamaExpiryDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.iqamaExpiryDate || '') : '',
      iqama_issue_date: this.formData.basicDetails.nationality !== 'Saudi Arabia' && this.formData.basicDetails.nationality ? (this.formData.identityProof.identityProofs[0]?.iqamaIssueDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.iqamaIssueDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.iqamaIssueDate || '') : '',
      iqama_country_id: null,
      title_id: this.formData.basicDetails.title ? Number(this.formData.basicDetails.title) : 1,
      role_id: this.formData.policy.role ? Number(this.formData.policy.role) : 1,
      middle_name: this.formData.basicDetails.middleName,
      nationality: this.formData.basicDetails.nationality,
      contract_type: this.formData.basicDetails.contractType,
      approved_travelers: this.formData.basicDetails.approvedTravelers,
      billing_entity: this.formData.billingDetails.billingEntity,
      cost_center_id: this.toOptionalNumber(this.formData.billingDetails.costCenter),
      travel_policy: this.formData.policy.travelPolicy,
      classification_id: this.toOptionalNumber(this.formData.policy.classification),
      grade_id: this.toOptionalNumber(this.formData.policy.grade),
      is_approver_required: this.formData.approver.isApproverRequired,
      can_be_approver: !!this.formData.approver.canBeApprover,
      approvers: this.formData.approver.isApproverRequired
        ? this.isEditMode
          ? mapFormApproversToUpdatePayload(this.formData.approver.approvers)
          : mapFormApproversToPayload(this.formData.approver.approvers)
        : [],
      ...this.buildPreferencesPayload(),
    };

    if (this.isEditMode) {
      const travelPolicyId = this.toOptionalNumber(this.formData.policy.travelPolicy);
      const { travel_policy: _travelPolicy, ...updateData } = data;
      return {
        ...updateData,
        travel_policy_ids: travelPolicyId != null ? [travelPolicyId] : [],
      } as UpdateEmployeeRequest;
    }

    return data as CreateEmployeeRequest;
  }

  private resolveTravelPolicyFormValue(data: Employee): string {
    if (data.travel_policies?.business?.id != null) {
      return String(data.travel_policies.business.id);
    }

    if (Array.isArray(data.travel_policy_ids) && data.travel_policy_ids.length > 0) {
      return String(data.travel_policy_ids[0]);
    }

    return data.travel_policy != null ? String(data.travel_policy) : '';
  }

  private createEmployee(employeeData: CreateEmployeeRequest): void {
    this.loading.set(true);
    const classificationId = this.toOptionalNumber(employeeData.classification_id);

    this.employeeService
      .createEmployee(employeeData)
      .pipe(
        switchMap((response) => {
          const userId = this.extractCreatedUserId(response);
          if (userId != null && classificationId != null) {
            return this.employeeService.syncEmployeeClassification(userId, classificationId).pipe(
              map(() => response),
              catchError(() => of(response))
            );
          }
          return of(response);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          this.snackbarService.success('Employee created successfully');
          this.loading.set(false);
          this.router.navigate(['/corporate/employee/list/employee']);
        },
        error: (error: any) => {
          this.snackbarService.error(error.error?.message || 'Failed to create employee');
          this.loading.set(false);
        }
      });
  }

  private updateEmployee(employeeData: UpdateEmployeeRequest): void {
    this.loading.set(true);
    const userId = Number(this.employeeId!);
    const classificationId = this.toOptionalNumber(employeeData.classification_id);

    this.employeeService
      .updateEmployee(userId, employeeData)
      .pipe(
        switchMap((response) => {
          if (classificationId != null) {
            return this.employeeService.syncEmployeeClassification(userId, classificationId).pipe(
              map(() => response),
              catchError(() => of(response))
            );
          }
          return of(response);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          this.snackbarService.success('Employee updated successfully');
          this.loading.set(false);
          this.router.navigate(['/corporate/employee/list/employee']);
        },
        error: (error: any) => {
          this.snackbarService.error(error.error?.message || 'Failed to update employee');
          this.loading.set(false);
        }
      });
  }

  onCancel(): void {
    this.router.navigate(['/corporate/employee/list/employee']);
  }

  onPasswordSubmitted(passwordData: { password: string; password_confirmation: string }): void {
    const employeeData = this.employeeDataToCreate();
    if (employeeData) {
      employeeData.password = passwordData.password;
      this.showPasswordPopup.set(false);
      this.createEmployee(employeeData);
    }
  }

  onPasswordCancelled(): void {
    this.showPasswordPopup.set(false);
    this.employeeDataToCreate.set(null);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private forcePatchChildComponents(): void {

    if (this.basicDetailsComponent) {
      this.basicDetailsComponent.patchFormWithData(this.formData.basicDetails);
    }

    if (this.policyComponent) {
      this.policyComponent.patchFormWithData(this.formData.policy);
    }

    if (this.approverComponent) {
      this.approverComponent.patchFormWithData(this.formData.approver);
    }

    if (this.preferencesComponent) {
      this.preferencesComponent.patchFormWithData(this.formData.preferences);
    }

    if (this.frequentFlyerComponent) {
      this.frequentFlyerComponent.patchFormWithData(this.formData.frequentFlyer);
    }
  }

  private syncPreferenceSectionsFromChildren(): void {
    if (this.preferencesComponent) {
      this.formData.preferences = this.preferencesComponent.getFormData();
    }
    if (this.frequentFlyerComponent) {
      this.formData.frequentFlyer = this.frequentFlyerComponent.getFormData();
    }
  }

  private loadPreferenceOptions(): void {
    this.employeeService
      .getEmployeePreferencesOptions()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (options) => {
          this.seatPreferenceOptions.set(this.toSelectOptions(options.seat_preferences));
          this.mealPreferenceOptions.set(this.toSelectOptions(options.meal_preferences));
          this.airlinePreferenceOptions.set(
            options.airlines
              .filter((airline: EmployeeAirlineOption) => Number(airline.id) > 0)
              .map((airline: EmployeeAirlineOption) => ({
                value: String(airline.id),
                label: airline.code ? `${airline.name} (${airline.code})` : airline.name,
              })),
          );
          this.cdr.markForCheck();
        },
        error: () => {
          this.seatPreferenceOptions.set([]);
          this.mealPreferenceOptions.set([]);
          this.airlinePreferenceOptions.set([]);
        },
      });
  }

  private toSelectOptions(options: EmployeePreferenceOption[]): SelectOption[] {
    return options.map((option) => ({
      value: option.value,
      label: option.label,
    }));
  }

  private mapFrequentFlyersToForm(data: Employee): EmployeeFormData['frequentFlyer']['frequentFlyers'] {
    const flyers = data.frequent_flyers ?? [];
    if (!flyers.length) {
      return [{ airline: '', frequentFlyerNumber: '' }];
    }
    return flyers.map((flyer) => ({
      airline: String(flyer.airline_id),
      frequentFlyerNumber: flyer.number ?? '',
    }));
  }

  private buildPreferencesPayload(): Pick<
    CreateEmployeeRequest,
    'seat_preference' | 'meal_preference' | 'frequent_flyers'
  > {
    const seat = this.formData.preferences.seatPreferences?.trim() || null;
    const meal = this.formData.preferences.meal?.trim() || null;
    const frequentFlyers = (this.formData.frequentFlyer.frequentFlyers ?? [])
      .map((flyer) => ({
        airline_id: this.resolveAirlineId(flyer.airline),
        number: String(flyer.frequentFlyerNumber ?? '').trim(),
      }))
      .filter(
        (flyer): flyer is { airline_id: number; number: string } =>
          flyer.airline_id != null && flyer.airline_id > 0 && !!flyer.number,
      );

    if (!this.isEditMode && !seat && !meal && frequentFlyers.length === 0) {
      return {};
    }

    return {
      seat_preference: seat,
      meal_preference: meal,
      frequent_flyers: frequentFlyers,
    };
  }

  private resolveAirlineId(rawAirline: unknown): number | null {
    const numericId = Number(rawAirline);
    if (Number.isFinite(numericId) && numericId > 0) {
      return numericId;
    }

    const text = String(rawAirline ?? '').trim().toLowerCase();
    if (!text) {
      return null;
    }

    const matchedOption = this.airlinePreferenceOptions().find((option) => {
      const label = option.label.toLowerCase();
      return String(option.value) === String(rawAirline) || label === text || label.includes(`(${text})`);
    });
    const resolvedId = Number(matchedOption?.value);
    return Number.isFinite(resolvedId) && resolvedId > 0 ? resolvedId : null;
  }

  private resolveBillingEntityName(data: Employee): string {
    if (
      data.billing_entity &&
      typeof data.billing_entity === 'object' &&
      data.billing_entity.invoice_profile?.billing_entity_name
    ) {
      return data.billing_entity.invoice_profile.billing_entity_name;
    }

    if (data.invoice_profile?.billing_entity_name) {
      return data.invoice_profile.billing_entity_name;
    }

    return typeof data.billing_entity === 'string' ? data.billing_entity : '';
  }

  private toOptionalNumber(value: unknown): number | undefined {
    if (value == null || value === '') {
      return undefined;
    }

    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }

  private extractCreatedUserId(response: unknown): number | null {
    const payload = (response as { data?: { id?: unknown }; id?: unknown }) ?? {};
    const id = payload.data?.id ?? payload.id;
    const parsed = Number(id);
    return Number.isNaN(parsed) ? null : parsed;
  }
}
