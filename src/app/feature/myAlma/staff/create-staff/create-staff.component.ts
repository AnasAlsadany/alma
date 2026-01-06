import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { StaffService } from '../services/staff.service';
import {
  CreateStaffRequest,
  Staff,
  UpdateStaffRequest,
} from '../../../../config/staff.interface';
import {
  StaffBasicDetailsFeatureComponent,
  StaffBasicDetails,
} from './staff-basic-details-feature/staff-basic-details-feature.component';
import {
  StaffIdentityProofFeatureComponent,
  StaffIdentityProof,
} from './staff-indentity-prof-feature/staff-indentity-prof-feature.component';
import {
  StaffManageFeatureComponent,
  StaffManagement,
} from './staff-manage-feature/staff-manage-feature.component';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../Auth/auth.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { PasswordPopupComponent } from '../../../../shared/components/password-popup/password-popup.component';
import {
  IRegister,
  IRegisterResponse,
} from '../../../../config/auth-config.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-staff',
  imports: [
    CommonModule,
    StaffBasicDetailsFeatureComponent,
    StaffIdentityProofFeatureComponent,
    StaffManageFeatureComponent,
    TranslateModule,
    PasswordPopupComponent,
  ],
  templateUrl: './create-staff.component.html',
  styleUrl: './create-staff.component.css',
})
export class CreateStaffComponent implements OnInit {
  @Input() staffToEdit: Staff | null = null;
  @Output() staffUpdated = new EventEmitter<void>();

  @ViewChild(StaffBasicDetailsFeatureComponent)
  basicDetailsComponent!: StaffBasicDetailsFeatureComponent;
  @ViewChild(StaffIdentityProofFeatureComponent)
  identityComponent!: StaffIdentityProofFeatureComponent;
  @ViewChild(StaffManageFeatureComponent)
  managementComponent!: StaffManageFeatureComponent;

  loading = false;
  error: string | null = null;
  success = false;
  showPasswordPopup = false;
  createdUserId: number | null = null;
  basicDetailsData: Partial<StaffBasicDetails> = {};
  basicDetailsValid = false;
  identityData: Partial<StaffIdentityProof> = {};
  identityValid = false;
  managementData: Partial<StaffManagement> = {};
  managementValid = false;

  // Computed properties
  get isEditMode(): boolean {
    return !!this.staffToEdit;
  }

  get pageTitle(): string {
    return this.isEditMode ? 'Edit Staff Member' : 'Create New Staff Member';
  }

  get isFormValid(): boolean {
    return this.basicDetailsValid && this.identityValid && this.managementValid;
  }

  constructor(
    private staffService: StaffService,
    private authService: AuthService,
    private snackbarService: SnackbarService,
    private router: Router
  ) { }

  ngOnInit(): void {
    if (this.isEditMode && this.staffToEdit) {
      this.populateFormForEdit(this.staffToEdit);
    }
  }

  onSubmit(): void {
    this.markAllFieldsAsTouched();

    if (this.isFormValid) {
      if (
        !this.managementData.role ||
        String(this.managementData.role).trim() === ''
      ) {
        this.error = 'Please select a role for the staff member.';
        return;
      }

      // Corporate selection is now optional
      // if (
      //   !this.managementData.corporates ||
      //   this.managementData.corporates.length === 0
      // ) {
      //   this.error =
      //     'Please select at least one corporate for the staff member.';
      //   return;
      // }

      this.loading = true;
      this.error = null;
      this.success = false;

      if (this.isEditMode) {
        this.updateStaff();
      } else {
        this.showPasswordPopup = true;
      }
    }
  }

  onPasswordSubmitted(passwordData: {
    password: string;
    password_confirmation: string;
  }): void {
    this.showPasswordPopup = false;
    this.createStaffProfile(passwordData);
  }

  onPasswordCancelled(): void {
    this.showPasswordPopup = false;
    this.loading = false;
  }

  private createStaffProfile(passwordData: {
    password: string;
    password_confirmation: string;
  }): void {
    // Build merged staff data (registration + profile) for CREATE
    const staffData: CreateStaffRequest = this.buildStaffData(
      this.createdUserId || 0,
      passwordData
    );

    this.staffService.createStaff(staffData).subscribe({
      next: (createdStaff) => {
        // If there's a profile photo file, upload it after creation
        if (this.basicDetailsData.profilePhotoFile && createdStaff.user?.id) {
          this.uploadProfileImage(
            createdStaff.user.id.toString(),
            this.basicDetailsData.profilePhotoFile
          );
        } else {
          this.handleCreationSuccess();
        }
      },
      error: (error) => {
        this.loading = false;
        const errorMessage =
          error.error?.message ||
          error.message ||
          'Failed to create staff profile. Please try again.';
        this.snackbarService.error(errorMessage);
        this.error = 'Failed to create staff profile. Please try again.';
      },
    });
  }

  private uploadProfileImage(userId: string, file: File): void {
    this.staffService.uploadImage(userId, file).subscribe({
      next: (response) => {
        this.snackbarService.success(
          'Staff created and profile image uploaded successfully'
        );
        this.handleCreationSuccess();
      },
      error: (error) => {
        const errorMessage =
          error.error?.message || error.message || 'Unknown error occurred';
        this.snackbarService.error(
          `Staff created successfully, but image upload failed: ${errorMessage}`
        );
        this.handleCreationSuccess();
      },
    });
  }

  private uploadProfileImageForEdit(userId: string, file: File): void {
    this.staffService.uploadImage(userId, file).subscribe({
      next: (response) => {
        this.snackbarService.success(
          'Staff updated and profile image uploaded successfully'
        );
        this.handleUpdateSuccess();
      },
      error: (error) => {
        const errorMessage =
          error.error?.message || error.message || 'Unknown error occurred';
        this.snackbarService.error(
          `Staff updated successfully, but image upload failed: ${errorMessage}`
        );
        this.handleUpdateSuccess();
      },
    });
  }

  private handleCreationSuccess(): void {
    this.loading = false;
    this.success = true;
    this.snackbarService.success('Staff member created successfully');
    this.router.navigate(['/alma/staff']);
    setTimeout(() => {
      this.resetForm();
      this.success = false;
    }, 2000);
  }

  private handleUpdateSuccess(): void {
    this.loading = false;
    this.success = true;
    this.snackbarService.success('Staff member updated successfully');
    this.staffUpdated.emit();
    setTimeout(() => {
      this.resetForm();
      this.success = false;
    }, 2000);
  }

  private updateStaff(): void {
    if (!this.staffToEdit) return;

    const staffData = this.buildStaffData();
    const updateData: UpdateStaffRequest = {
      id: this.staffToEdit.id?.toString() || '',
      ...staffData,
      // For updates, use corporate_ids instead of corporate_admin_ids
      corporate_ids: this.managementData.corporates || [],
    };
    // Remove corporate_admin_ids from update payload
    delete (updateData as any).corporate_admin_ids;

    this.staffService.updateStaff(updateData).subscribe({
      next: (updatedStaff) => {
        // If there's a new profile photo file, upload it after update
        if (this.basicDetailsData.profilePhotoFile && this.staffToEdit?.id) {
          this.uploadProfileImageForEdit(
            this.staffToEdit.id.toString(),
            this.basicDetailsData.profilePhotoFile
          );
        } else {
          this.handleUpdateSuccess();
        }
      },
      error: (error) => {
        this.loading = false;
        const errorMessage =
          error.error?.message ||
          error.message ||
          'Failed to update staff member. Please try again.';
        this.snackbarService.error(errorMessage);
        this.error = 'Failed to update staff member. Please try again.';
      },
    });
  }

  private buildStaffData(
    createdUserId?: number,
    passwordData?: { password: string; password_confirmation: string }
  ): CreateStaffRequest {
    const staffData: CreateStaffRequest = {
      profile_picture: this.basicDetailsData.profilePhoto || '',
      name: `${this.basicDetailsData.firstName || ''} ${this.basicDetailsData.lastName || ''
        }`.trim(),
      role: 'employee',
      first_name: this.basicDetailsData.firstName || '',
      middle_name: this.basicDetailsData.middleName || '',
      last_name: this.basicDetailsData.lastName || '',
      gender: this.basicDetailsData.gender as 'male' | 'female',
      nationality: this.basicDetailsData.nationality || '',
      date_of_birth: this.formatDateForAPI(this.basicDetailsData.dateOfBirth),
      phone_number: this.basicDetailsData.mobileNumber || '',
      email: this.basicDetailsData.workEmail || '',
      employee_code: this.basicDetailsData.employeeCode || '',
      branch_code: this.basicDetailsData.branchCode || '',
      remark: this.basicDetailsData.remark || '',

      identity: 'passport',
      identity_name:
        this.identityData.identityName ||
        `${this.basicDetailsData.firstName || ''} ${this.basicDetailsData.lastName || ''
          }`.trim(),
      passport_number: this.identityData.passportNumber || '',
      passport_expiry_date: this.formatDateForAPI(
        this.identityData.passportExpiryDate
      ),
      passport_name: this.identityData.identityName || '',
      passport_country_id: null,
      issue_date: this.formatDateForAPI(this.identityData.passportIssueDate),
      // National ID fields (for Saudi nationals) - only populate if Saudi
      national_name:
        this.basicDetailsData.nationality === 'Saudi Arabia'
          ? this.identityData.nationalIdName || ''
          : '',
      national_number:
        this.basicDetailsData.nationality === 'Saudi Arabia'
          ? this.identityData.nationalIdNumber || ''
          : '',
      national_expiry_date:
        this.basicDetailsData.nationality === 'Saudi Arabia'
          ? this.formatDateForAPI(this.identityData.nationalIdExpiryDate)
          : '',
      national_issue_date:
        this.basicDetailsData.nationality === 'Saudi Arabia'
          ? this.formatDateForAPI(this.identityData.nationalIdIssueDate)
          : '',
      // Iqama fields (for non-Saudi nationals) - only populate if not Saudi
      iqama_name:
        this.basicDetailsData.nationality !== 'Saudi Arabia' &&
          this.basicDetailsData.nationality
          ? this.identityData.iqamaName || ''
          : '',
      iqama_number:
        this.basicDetailsData.nationality !== 'Saudi Arabia' &&
          this.basicDetailsData.nationality
          ? this.identityData.iqamaNumber || ''
          : '',
      iqama_expiry_date:
        this.basicDetailsData.nationality !== 'Saudi Arabia' &&
          this.basicDetailsData.nationality
          ? this.formatDateForAPI(this.identityData.iqamaExpiryDate)
          : '',
      iqama_issue_date:
        this.basicDetailsData.nationality !== 'Saudi Arabia' &&
          this.basicDetailsData.nationality
          ? this.formatDateForAPI(this.identityData.iqamaIssueDate)
          : '',
      iqama_country_id: null,

      // Corporate and role data
      corporate_admin_ids: this.managementData.corporates || [],
      title_id: this.basicDetailsData.title || '',
      role_id: this.managementData.role || '',
      skipInvitationEmail: this.managementData.skipInvitationEmail || false,
      password: passwordData?.password,
      password_confirmation: passwordData?.password_confirmation,
    };
    if (createdUserId && passwordData) {
      staffData.user_id = createdUserId?.toString() || '';
    }
    return staffData;
  }

  private parseMobileNumber(mobileNumber: string): {
    countryCode: string;
    number: string;
  } {
    // Parse phone number like "+966 123-456-7890" into country code and number
    const match = mobileNumber.match(/^(\+\d{1,4})\s?(.+)$/);
    if (match) {
      return {
        countryCode: match[1],
        number: match[2],
      };
    }

    // Default fallback
    return {
      countryCode: '+966',
      number: mobileNumber,
    };
  }

  onBasicDetailsChange(data: StaffBasicDetails): void {
    this.basicDetailsData = data;
  }

  onBasicDetailsValid(isValid: boolean): void {
    this.basicDetailsValid = isValid;
  }

  onIdentityDataChange(data: StaffIdentityProof): void {
    this.identityData = data;
  }

  onIdentityFormValid(isValid: boolean): void {
    this.identityValid = isValid;
  }

  onManagementDataChange(data: StaffManagement): void {
    this.managementData = data;
  }

  onManagementFormValid(isValid: boolean): void {
    this.managementValid = isValid;
  }

  private populateFormForEdit(staff: any): void {
    const profileImageUrl =
      staff?.staff_profile?.profile_picture ||
      staff?.staff_profile?.profile_picture_url ||
      staff?.user?.profile_image_url ||
      staff?.profile_image_url ||
      staff?.profile_picture ||
      '';

    this.basicDetailsData = {
      user_id: staff.id?.toString() || '',
      profilePhoto: profileImageUrl,
      title: staff.staff_profile?.title_id?.toString() || '',
      firstName: staff.staff_profile?.first_name,
      middleName: staff.staff_profile?.middle_name || '',
      lastName: staff.staff_profile?.last_name,
      gender: staff.staff_profile?.gender,
      nationality: staff.staff_profile?.nationality || '',
      dateOfBirth:
        this.parseDateFromAPI(staff.staff_profile?.date_of_birth) || undefined,
      mobileNumber: staff.staff_profile?.phone_number,
      workEmail: staff.staff_profile?.email,
      employeeCode: staff.staff_profile?.employee_code,
      branchCode: staff.staff_profile?.branch_code,
      remark: staff.staff_profile?.remark || '',
    };

    // Transform Staff data to StaffIdentityProof format
    this.identityData = {
      identityType: staff.staff_profile?.identity || 'national_id', // Default since passport_number is required
      isSaudiNational: Boolean(staff.staff_profile?.saudi_national), // Convert to boolean
      identityName:
        staff.staff_profile?.identity_name ||
        `${staff.staff_profile?.first_name} ${staff.staff_profile?.last_name}`.trim(),
      passportNumber: staff.staff_profile?.passport_number || '',
      passportExpiryDate:
        this.parseDateFromAPI(
          staff.staff_profile?.passport_expiry_date || ''
        ) || new Date(2030, 0, 1),
      passportIssueDate:
        this.parseDateFromAPI(staff.staff_profile?.issue_date || '') ||
        new Date(2020, 0, 1),
      nationalIdName: staff.staff_profile?.national_name || '',
      nationalIdNumber: staff.staff_profile?.national_number || '',
      nationalIdExpiryDate:
        this.parseDateFromAPI(
          staff.staff_profile?.national_expiry_date || ''
        ) || new Date(2030, 0, 1),
      nationalIdIssueDate:
        this.parseDateFromAPI(staff.staff_profile?.national_issue_date || '') ||
        new Date(2020, 0, 1),
      iqamaName: staff.staff_profile?.iqama_name || '',
      iqamaNumber: staff.staff_profile?.iqama_number || '',
      iqamaExpiryDate:
        this.parseDateFromAPI(staff.staff_profile?.iqama_expiry_date || '') ||
        new Date(2030, 0, 1),
      iqamaIssueDate:
        this.parseDateFromAPI(staff.staff_profile?.iqama_issue_date || '') ||
        new Date(2020, 0, 1),
    };

    let corporates: string[] = [];
    const corporateIds =
      staff.staff_profile?.corporate_admin_ids ||
      staff.staff_profile?.corporate_ids;
    if (corporateIds) {
      if (Array.isArray(corporateIds)) {
        corporates = corporateIds.map((id: any) => String(id));
      } else if (typeof corporateIds === 'string') {
        try {
          const parsed = JSON.parse(corporateIds);
          if (Array.isArray(parsed)) {
            corporates = parsed.map((id: any) => String(id));
          } else if (typeof parsed === 'object' && parsed !== null) {
            corporates = Object.values(parsed).map((id: any) => String(id));
          }
        } catch (e) {
          corporates = [String(corporateIds)];
        }
      } else {
        corporates = [String(corporateIds)];
      }
    }

    // Populate management data
    this.managementData = {
      corporates: corporates,
      role: staff.staff_profile?.role_id?.toString() || '', // Use role_id as the role value
      roleId: staff.staff_profile?.role_id?.toString() || '',
      skipInvitationEmail: staff.staff_profile?.skipInvitationEmail || false,
    };
  }

  private formatDateForAPI(date: Date | string | null | undefined): string {
    if (!date) return '';

    if (date instanceof Date) {
      return date.toISOString().split('T')[0]; // YYYY-MM-DD format
    }

    // If it's already a string, return as is
    return date.toString();
  }

  private parseDateFromAPI(dateString: string): Date | null {
    if (!dateString) return null;

    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? null : date;
    } catch {
      return null;
    }
  }

  resetForm(): void {
    this.basicDetailsData = {
      dateOfBirth: new Date(1999, 0, 1), // Reset to default date
    };
    this.basicDetailsValid = false;
    this.identityData = {
      identityType: 'passport',
      isSaudiNational: true,
      passportExpiryDate: new Date(2030, 0, 1),
      passportIssueDate: new Date(2020, 0, 1),
      nationalIdName: '',
      nationalIdExpiryDate: new Date(2030, 0, 1),
      nationalIdIssueDate: new Date(2020, 0, 1),
      iqamaName: '',
      iqamaExpiryDate: new Date(2030, 0, 1),
      iqamaIssueDate: new Date(2020, 0, 1),
    };
    this.identityValid = false;
    this.managementData = {
      corporates: [],
      role: '',
      skipInvitationEmail: false,
    };
    this.managementValid = false;
    this.error = null;
    this.success = false;
    this.showPasswordPopup = false;
    this.createdUserId = null;
  }

  private markAllFieldsAsTouched(): void {
    // Mark all form fields as touched to show validation errors
    if (this.basicDetailsComponent) {
      this.basicDetailsComponent.markAllFieldsAsTouched();
    }
    if (this.identityComponent) {
      this.identityComponent.markAllFieldsAsTouched();
    }
    if (this.managementComponent) {
      this.managementComponent.markAllFieldsAsTouched();
    }
  }
}
