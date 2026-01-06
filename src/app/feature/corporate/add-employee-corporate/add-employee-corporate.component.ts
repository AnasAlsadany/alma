import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, ChangeDetectionStrategy, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { PasswordPopupComponent } from '../../../shared/components/password-popup/password-popup.component';
import { EmployeeService, CreateEmployeeRequest, UpdateEmployeeRequest, Employee } from '../services/employee.service';
import { SnackbarService } from '../../../shared/components/snackbar';

// Import section components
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
    CommonModule,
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
      nationality: ''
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
      travelPolicy: 'default',
      classification: 'A',
      grade: '',
      role: 'finance',
      canBookForOthers: false,
      doNotSendInvitation: false
    },
    approver: {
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
    return this.sectionValidity()['basicDetails'] === true;
  });

  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  showPasswordPopup = signal<boolean>(false);
  employeeDataToCreate = signal<CreateEmployeeRequest | null>(null);

  constructor(
    private router: Router,
    private employeeService: EmployeeService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit(): void {
    if (this.isEditMode) {
      if (this.initialEmployeeData) {
        // Use the data passed from parent component
        this.populateFormWithEmployeeData(this.initialEmployeeData);
      } else if (this.employeeId) {
        // Fallback to loading from service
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
        error: () => {
          this.snackbarService.error('Failed to load employee data');
          this.loading.set(false);
        }
      });
  }

  private populateFormWithEmployeeData(employeeData?: Employee): void {
    const data = employeeData || this.initialEmployeeData;

    if (!data) {
      return;
    }

    // Map the employee data to form structure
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
      nationality: data.nationality || staffProfile?.nationality || 'Saudi Arabia'
    };

    const identityProof = {
      identityProofs: [{
        documentType: staffProfile?.identity || 'passport',
        name: staffProfile?.identity_name || `${staffProfile?.first_name} ${staffProfile?.last_name}`.trim(),
        documentNumber: staffProfile?.passport_number || '',
        expiryDate: staffProfile?.passport_expiry_date ? new Date(staffProfile.passport_expiry_date) : new Date(2030, 0, 1),
        issueDate: staffProfile?.issue_date ? new Date(staffProfile.issue_date) : new Date(2020, 0, 1),
        saudiNational: staffProfile?.saudi_national === true,
        // National ID fields (for Saudi nationals)
        nationalIdName: staffProfile?.national_name || '',
        nationalIdNumber: staffProfile?.national_number || '',
        nationalIdExpiryDate: staffProfile?.national_expiry_date ? new Date(staffProfile.national_expiry_date) : new Date(2030, 0, 1),
        nationalIdIssueDate: staffProfile?.national_issue_date ? new Date(staffProfile.national_issue_date) : new Date(2020, 0, 1),
        // Iqama fields (for non-Saudi nationals)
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
        billingEntity: data.billing_entity || '',
        costCenter: data.cost_center || ''
      },
      policy: {
        travelPolicy: data.travel_policy || 'default',
        classification: data.classification_id || '',
        grade: data.grade_id || '',
        role: staffProfile?.role_id?.toString() || '',
        canBookForOthers: false,
        doNotSendInvitation: false
      },
      approver: {
        isApproverRequired: data.is_approver_required || false,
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
          visaType: '',
          visaNumber: '',
          issueDate: new Date(1999, 0, 1),
          expiryDate: new Date(1999, 0, 1)
        }]
      }
    };

    // Force patch child components after a short delay to ensure they're initialized
    setTimeout(() => {
      this.forcePatchChildComponents();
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
      // Only mark basic details fields as touched since only basic details are required
      if (this.basicDetailsComponent) {
        this.basicDetailsComponent.markAllFieldsAsTouched();
      }
      return;
    }

    if (this.isEditMode && this.employeeId) {
      const updateData = this.prepareEmployeeData() as UpdateEmployeeRequest;
      this.updateEmployee(updateData);
    } else {
      // For new employees, show password popup first
      this.employeeDataToCreate.set(this.prepareEmployeeData() as CreateEmployeeRequest);
      this.showPasswordPopup.set(true);
    }
  }

  private prepareEmployeeData(): CreateEmployeeRequest | UpdateEmployeeRequest {
    const data = {
      // User registration fields (required for creation)
      name: `${this.formData.basicDetails.firstName} ${this.formData.basicDetails.lastName}`.trim(),
      email: this.formData.basicDetails.workEmail,
      password: '', // Will be set from password popup
      role: 'employee', // Default role for employees

      // Employee profile fields (mapped to API field names)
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
      // National ID fields (for Saudi nationals) - only populate if Saudi
      national_name: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdName || '') : '',
      national_number: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdNumber || '') : '',
      national_expiry_date: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdExpiryDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.nationalIdExpiryDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.nationalIdExpiryDate || '') : '',
      national_issue_date: this.formData.basicDetails.nationality === 'Saudi Arabia' ? (this.formData.identityProof.identityProofs[0]?.nationalIdIssueDate instanceof Date
        ? this.formData.identityProof.identityProofs[0]?.nationalIdIssueDate.toISOString().split('T')[0]
        : this.formData.identityProof.identityProofs[0]?.nationalIdIssueDate || '') : '',
      // Iqama fields (for non-Saudi nationals) - only populate if not Saudi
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
      billing_entity: this.formData.billingDetails.billingEntity,
      cost_center: this.formData.billingDetails.costCenter,
      travel_policy: this.formData.policy.travelPolicy,
      classification_id: this.formData.policy.classification,
      grade_id: this.formData.policy.grade,
      is_approver_required: this.formData.approver.isApproverRequired,
      approvers: this.formData.approver.approvers,
      seat_preferences: this.formData.preferences.seatPreferences,
      meal_preferences: this.formData.preferences.meal,
      frequent_flyer_airlines: this.formData.frequentFlyer.frequentFlyers[0]?.airline,
      frequent_flyer_number: this.formData.frequentFlyer.frequentFlyers[0]?.frequentFlyerNumber
    };

    if (this.isEditMode) {
      return data as UpdateEmployeeRequest;
    } else {
      return data as CreateEmployeeRequest;
    }
  }

  private createEmployee(employeeData: CreateEmployeeRequest): void {
    this.loading.set(true);
    this.employeeService.createEmployee(employeeData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success('Employee created successfully');
          this.loading.set(false);
          this.router.navigate(['/corporate/employee/list/employee']);
        },
        error: () => {
          this.snackbarService.error('Failed to create employee');
          this.loading.set(false);
        }
      });
  }

  private updateEmployee(employeeData: UpdateEmployeeRequest): void {
    this.loading.set(true);
    this.employeeService.updateEmployee(Number(this.employeeId!), employeeData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success('Employee updated successfully');
          this.loading.set(false);
          this.router.navigate(['/corporate/employee/list/employee']);
        },
        error: () => {
          this.snackbarService.error('Failed to update employee');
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
    // Force patch basic details component
    if (this.basicDetailsComponent) {
      this.basicDetailsComponent.patchFormWithData(this.formData.basicDetails);
    }

    // TODO: Add force patching for other child components if needed
  }
}
