import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
  computed,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditBasicComponent } from './edit/basic/edit-basic.component';
import { EditPassportComponent } from './edit/passport/edit-passport.component';
import { EditPreferencesComponent } from './edit/preferences/edit-preferences.component';
import { PasswordComponent } from './edit/password/password.component';
import { MemberComponent } from './edit/member/member.component';
import { FormControl } from '@angular/forms';
import { ProfileService } from '../profile.service';
import { FamilyService, FamilyMember as ApiFamilyMember } from '../services/family.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GlobalService } from '../../../core/services/global.service';
import { SnackbarService } from '../../../shared/components/snackbar';
import { AuthService } from '../../Auth/auth.service';
import { RoleService } from '../../role-feature/role.service';
import { TOTPService } from '../../Auth/services/totp.service';
import { RouterModule } from '@angular/router';
import { ProfileSidebarComponent } from './sections/profile-sidebar/profile-sidebar.component';
import { ProfileMainDetailsComponent } from './sections/profile-main-details/profile-main-details.component';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { Subject, takeUntil } from 'rxjs';
import { Passport, Iqama, FamilyMember, Preferences, Basic, secrite, ProfileData } from './interfaces/profile.interface';

@Component({
  selector: 'app-profile2',
  standalone: true,
  imports: [
    CommonModule,
    EditBasicComponent,
    EditPassportComponent,
    EditPreferencesComponent,
    PasswordComponent,
    MemberComponent,
    TranslateModule,
    RouterModule,
    PageHeadComponent,
    ProfileSidebarComponent,
    ProfileMainDetailsComponent
  ],
  templateUrl: './profile2.component.html',
  styleUrl: './profile2.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile2Component implements OnInit, OnDestroy {
  @Input() companyDetails: any = {};
  @Output() dataToParent = new EventEmitter<any>();
  @ViewChild('fileInput') fileInput!: ElementRef;
  passports = signal<any[]>([]);
  iqamas = signal<any[]>([]);
  identities: any[] = [];
  roles = signal<any[]>([]);

  logoPreview = signal<string>('');
  selectedLogoFile!: File;
  isEditBasicMode = signal(false);
  isEditPassportMode = signal(false);
  isEditPreferencesMode = signal(false);
  isEditIqamaMode = signal(false);
  isEditPassMode = signal(false);
  isEditMemberMode = signal(false);
  isEditMode = signal(false);
  editingPassportIndex = signal(-1);
  editingIqamaIndex = signal(-1);
  editingMemberIndex = signal(-1);
  totpEnabled = signal(false);
  private destroy$ = new Subject<void>();

  inputphoto = new FormControl('');

  profileData = signal<ProfileData>({
    basic: {
      completionPercentage: 0,
      gender: '',
      dateOfBirth: '',
      role: '',
      title: '',
      firstName: '',
      middleName: '',
      lastName: '',
    },
    preferences: {
      seatPreferences: 'window',
      meal: 'vegan',
      frequentFlyerNumber: '345',
      frequentFlyerAirlines: 'flynas',
      travelAlerts: true,
      allBillingEntities: true,
    },
    secrite: {
      email: 'mohamed.s@almatravel.co',
      password: '12345678',
      mobileNumber: '+966-0508723461',
    },
    passports: [],
    iqamas: [],
    familyMembers: [],
  });

  userProfile = signal<any>(null);

  constructor(
    private profileService: ProfileService,
    private familyService: FamilyService,
    private globalService: GlobalService,
    private snackbarService: SnackbarService,
    private authService: AuthService,
    private roleService: RoleService,
    private translateService: TranslateService,
    private totpService: TOTPService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    // Load roles first, then load profile data
    // this.roleService.getRoles().pipe(takeUntil(this.destroy$)).subscribe((res) => {
    //   this.roles.set(res.data || res);
    //   this.cdr.markForCheck();
    // });
    this.loadProfileData();
    this.loadTOTPStatus();
    this.loadFamilyMembersApi();
    if (this.companyDetails) {
      this.profileData.update(data => ({ ...data, ...this.companyDetails }));
      this.cdr.markForCheck();
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  loadFamilyMembersApi() {
    this.familyService.getAllFamilyMembers().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        // Handle different response formats
        let familyMembers: ApiFamilyMember[] = [];

        if (Array.isArray(response)) {
          familyMembers = response;
        } else if (response && response.success && response.data && Array.isArray(response.data)) {
          // Handle the actual API response format: {success: true, data: [...], message: '...'}
          familyMembers = response.data;
        } else if (response && response.data && Array.isArray(response.data)) {
          familyMembers = response.data;
        } else if (response && response.family_members && Array.isArray(response.family_members)) {
          familyMembers = response.family_members;
        } else if (response && response.family && Array.isArray(response.family)) {
          familyMembers = response.family;
        } else {
          familyMembers = [];
        }

        // Convert API family members to local format
        this.profileData.update(data => ({
          ...data,
          familyMembers: familyMembers.map(member => this.convertApiToLocalFamilyMember(member))
        }));
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading family members:', error);
        this.snackbarService.error(this.translateService.instant('FAMILY_MEMBER_LOAD_ERROR'));
      }
    });
  }

  loadProfileData() {
    this.profileService.getProfile().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.userProfile.set(res);

      // Updated to handle new API structure
      const profile = res?.profile;
      this.passports.set(profile?.passports || []);
      this.iqamas.set(profile?.iqamas || []);

      // Update profileData.basic with actual data
      if (profile) {
        this.profileData.update(data => ({
          ...data,
          basic: {
            ...data.basic,
            gender: profile.gender || '',
            dateOfBirth: profile.date_of_birth || '',
            role: profile.role_id || '',
            firstName: profile.first_name || '',
            middleName: profile.middle_name || '',
            lastName: profile.last_name || '',
          }
        }));
      }
      this.cdr.markForCheck();
    });
  }

  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        return;
      }

      this.selectedLogoFile = file;
      this.profileData.update(data => ({ ...data, logoFile: file }));

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.logoPreview.set(e.target.result);
        this.profileData.update(data => ({ ...data, logoUrl: e.target.result }));

        const currentProfile = this.userProfile();
        if (currentProfile && currentProfile.user) {
          this.userProfile.update(profile => ({
            ...profile,
            user: { ...profile.user, profile_image_url: e.target.result }
          }));
        }
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);

      this.globalService.changeAuthUserPicture(file).pipe(takeUntil(this.destroy$)).subscribe(
        (res: any) => {
          this.snackbarService.success(res.message);
          if (res && res.picture) {
            this.snackbarService.success(res.message);
            const currentProfile = this.userProfile();
            if (currentProfile && currentProfile.user) {
              this.userProfile.update(profile => ({
                ...profile,
                user: { ...profile.user, profile_image_url: res.picture }
              }));
            }
            this.profileData.update(data => ({ ...data, logoUrl: res.picture }));
            this.logoPreview.set(res.picture);
            this.cdr.markForCheck();
          }
          document.location.reload();
        },
        (error) => {
          console.error('Error uploading image:', error);
          this.snackbarService.error(error.message);
        }
      );
    }
  }

  // Section editing methods
  editSection(section: string) {
    this.isEditMode.set(true);
    if (section === 'basic') {
      this.isEditBasicMode.set(true);
    } else if (section === 'preferences') {
      this.isEditPreferencesMode.set(true);
    } else if (section === 'pass') {
      this.isEditPassMode.set(true);
    } else if (section === 'member') {

      this.isEditMemberMode.set(true);
      this.editingMemberIndex.set(-1); // Set to -1 to indicate adding new member

      // Update member data for component
      this.updateMemberDataForComponent();

    }
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
    // Implement other section editing logic
  }

  onCancelEdit() {
    this.close();
  }

  logout() {
    this.authService.logout();
  }

  // Passport methods
  deletePassport(index: number) {
    this.profileData.update(data => {
      const passports = [...data.passports];
      passports.splice(index, 1);
      return { ...data, passports };
    });
    this.cdr.markForCheck();
  }
  deleteIqama(index: number) {
    this.profileData.update(data => {
      const iqamas = [...data.iqamas];
      iqamas.splice(index, 1);
      return { ...data, iqamas };
    });
    this.cdr.markForCheck();
  }

  editPassport(index: number) {
    this.editingPassportIndex.set(index);
    this.isEditPassportMode.set(true);
    this.isEditMode.set(true);
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }
  editIqama(index?: number) {
    // Handle iqama editing for new API structure
    if (index !== undefined) {
      this.editingIqamaIndex.set(index);
    }
    this.isEditIqamaMode.set(true);
    this.isEditMode.set(true);
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }

  onPassportDetailsUpdated(updatedDetails: any) {
    // Prepare the data for API submission - include ALL fields
    const currentProfile = this.userProfile();
    const profile = currentProfile?.profile;
    const profileData = {
      // Basic details - use updated values if provided, otherwise keep existing values
      title_id: updatedDetails.title_id || profile?.title_id,
      first_name: updatedDetails.firstName || updatedDetails.first_name || profile?.first_name,
      middle_name: updatedDetails.middleName || updatedDetails.middle_name || profile?.middle_name,
      last_name: updatedDetails.lastName || updatedDetails.last_name || profile?.last_name,
      date_of_birth: updatedDetails.dateOfBirth || updatedDetails.date_of_birth || profile?.date_of_birth,
      nationality: updatedDetails.nationality || profile?.nationality,
      country_of_residence: updatedDetails.countryOfResidence || updatedDetails.country_of_residence || profile?.country_of_residence,
      email: updatedDetails.emailAddress || updatedDetails.email || profile?.email,
      country_code: updatedDetails.countryCode || updatedDetails.country_code || profile?.country_code,
      phone_number: updatedDetails.mobileNumber || updatedDetails.phone_number || profile?.phone_number,
      gender: profile?.gender,

      // Identity fields - update with new values
      identity: updatedDetails.identity || profile?.identity,
      passport_name:
        updatedDetails.passport_name ||
        profile?.passport_name,
      passport_number:
        updatedDetails.passport_number ||
        profile?.passport_number,
      passport_expiry_date:
        updatedDetails.passport_expiry_date ||
        profile?.passport_expiry_date,
      issue_date:
        updatedDetails.issue_date || profile?.issue_date,
      national_name:
        updatedDetails.national_name ||
        profile?.national_name,
      national_number:
        updatedDetails.national_number ||
        profile?.national_number,
      national_expiry_date:
        updatedDetails.national_expiry_date ||
        profile?.national_expiry_date,
      national_issue_date:
        updatedDetails.national_issue_date ||
        profile?.national_issue_date,
      iqama_name:
        updatedDetails.iqama_name || profile?.iqama_name,
      iqama_number:
        updatedDetails.iqama_number || profile?.iqama_number,
      iqama_expiry_date:
        updatedDetails.iqama_expiry_date ||
        profile?.iqama_expiry_date,
      iqama_issue_date:
        updatedDetails.iqama_issue_date ||
        profile?.iqama_issue_date,
      saudi_national:
        updatedDetails.saudi_national ??
        profile?.saudi_national,
    };

    // Call API to update profile
    this.profileService.updateStaffProfile(profileData).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {

        // Refresh profile data from API to show latest changes
        this.profileService.getProfile().pipe(takeUntil(this.destroy$)).subscribe({
          next: (res) => {
            this.userProfile.set(res);
            this.snackbarService.success(
              'Identity details updated successfully!'
            );
            this.isEditPassportMode.set(false);
            this.isEditMode.set(false);
            this.editingPassportIndex.set(-1);
            window.scrollTo(0, 0);
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Error refreshing profile:', error);
            this.snackbarService.error(
              'Profile updated but failed to refresh data.'
            );
            this.isEditPassportMode.set(false);
            this.isEditMode.set(false);
            this.editingPassportIndex.set(-1);
            window.scrollTo(0, 0);
            this.cdr.markForCheck();
          },
        });
      },
      error: (error) => {
        console.error('Error updating profile:', error);
        this.snackbarService.error(
          'Failed to update profile. Please try again.'
        );
      },
    });
  }
  onIqamaDetailsUpdated(updatedDetails: any) {
    const index = this.editingIqamaIndex();
    if (index >= 0) {
      const iqamas = this.iqamas();
      iqamas[index] = {
        ...iqamas[index],
        ...updatedDetails,
      };
      this.iqamas.set(iqamas);
    }
    this.isEditIqamaMode.set(false);
    this.isEditMode.set(false);
    this.editingIqamaIndex.set(-1);
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }

  onCancelEditPassport() {
    this.isEditPassportMode.set(false);
    this.isEditMode.set(false);
    this.editingPassportIndex.set(-1);
    this.cdr.markForCheck();
  }

  getDefaultPassportDetails() {
    return {
      // Basic details
      title: '',
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: '',
      nationality: '',
      countryOfResidence: '',
      emailAddress: '',
      countryCode: '+966',
      mobileNumber: '',
      confirmation: false,

      // Identity fields
      identity: 'passport',
      passport_name: '',
      passport_number: '',
      passport_expiry_date: '',
      issue_date: '',
      national_name: '',
      national_number: '',
      national_expiry_date: '',
      national_issue_date: '',
      iqama_name: '',
      iqama_number: '',
      iqama_expiry_date: '',
      iqama_issue_date: '',
      saudi_national: true,
    };
  }

  getPassportDetailsForEdit(): any {
    const currentProfile = this.userProfile();
    if (currentProfile?.profile) {
      const profile = currentProfile.profile;

      // Determine identity type based on which data exists
      let identityType = profile.identity || 'passport';
      const hasPassportData = !!(profile.passport_name || profile.passport_number);
      const hasNationalData = !!(profile.national_name || profile.national_number);

      // If identity is not set, determine from available data
      if (!profile.identity) {
        if (hasPassportData) {
          identityType = 'passport';
        } else if (hasNationalData) {
          identityType = 'national_id';
        }
      }

      return {
        // Basic details - pass title_id as is since the form will handle the mapping
        title: profile.title_id || '',
        firstName: profile.first_name || '',
        middleName: profile.middle_name || '',
        lastName: profile.last_name || '',
        dateOfBirth: profile.date_of_birth || '',
        nationality: profile.nationality || '',
        countryOfResidence: profile.country_of_residence || '',
        emailAddress: profile.email || '',
        countryCode: profile.country_code || '+966',
        mobileNumber: profile.phone_number || '',
        confirmation: false,

        // Identity fields
        identity: identityType,
        passport_name: profile.passport_name || '',
        passport_number: profile.passport_number || '',
        passport_expiry_date: profile.passport_expiry_date || '',
        issue_date: profile.issue_date || '',
        national_name: profile.national_name || '',
        national_number: profile.national_number || '',
        national_expiry_date: profile.national_expiry_date || '',
        national_issue_date: profile.national_issue_date || '',
        iqama_name: profile.iqama_name || '',
        iqama_number: profile.iqama_number || '',
        iqama_expiry_date: profile.iqama_expiry_date || '',
        iqama_issue_date: profile.iqama_issue_date || '',
        saudi_national: profile.saudi_national ?? true,
      };
    }

    return this.getDefaultPassportDetails();
  }

  /**
   * Load family members from API
   */
  loadFamilyMembers() {
    this.familyService.getAllFamilyMembers().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        // Handle different response formats
        let familyMembers: ApiFamilyMember[] = [];

        if (Array.isArray(response)) {
          familyMembers = response;
        } else if (response && response.success && response.data && Array.isArray(response.data)) {
          // Handle the actual API response format: {success: true, data: [...], message: '...'}
          familyMembers = response.data;
        } else if (response && response.data && Array.isArray(response.data)) {
          familyMembers = response.data;
        } else if (response && response.family_members && Array.isArray(response.family_members)) {
          familyMembers = response.family_members;
        } else if (response && response.family && Array.isArray(response.family)) {
          familyMembers = response.family;
        } else {
          familyMembers = [];
        }

        // Convert API family members to local format
        this.profileData.update(data => ({
          ...data,
          familyMembers: familyMembers.map(member => this.convertApiToLocalFamilyMember(member))
        }));
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading family members:', error);
        this.snackbarService.error(this.translateService.instant('FAMILY_MEMBER_LOAD_ERROR'));
      }
    });
  }

  /**
   * Convert API family member to local format
   */
  private convertApiToLocalFamilyMember(apiMember: ApiFamilyMember): FamilyMember {
    const isSaudi = apiMember.nationality === 'Saudi Arabia' || apiMember.nationality === 'Saudi' || apiMember.is_saudi_national;

    // Create base identity data with all fields
    const baseIdentityData = {
      title: apiMember.title || '',
      firstName: apiMember.firstname,
      middleName: apiMember.middlename || '',
      lastName: apiMember.lastname,
      dateOfBirth: apiMember.date_of_birth,
      nationality: apiMember.nationality || '',
      countryOfResidence: '',
      emailAddress: apiMember.email || '',
      countryCode: '+966',
      mobileNumber: apiMember.phone_number || '',
      confirmation: false,
      // Identity fields for the form
      passport_name: apiMember.passport_name || apiMember.firstname,
      passport_number: apiMember.passport_number || '',
      passport_expiry_date: apiMember.passport_expiry_date || '',
      issue_date: apiMember.issue_date || '',
      national_name: apiMember.national_name || apiMember.firstname,
      national_number: apiMember.national_number || '',
      national_expiry_date: apiMember.national_expiry_date || '',
      national_issue_date: apiMember.national_issue_date || '',
      iqama_name: apiMember.iqama_name || apiMember.firstname,
      iqama_number: apiMember.iqama_number || '',
      iqama_expiry_date: apiMember.iqama_expiry_date || '',
      iqama_issue_date: apiMember.iqama_issue_date || '',
      saudi_national: isSaudi
    };

    return {
      id: apiMember.id,
      basic: {
        completionPercentage: 0,
        gender: apiMember.gender,
        dateOfBirth: apiMember.date_of_birth,
        role: '',
        title: apiMember.title || '',
        firstName: apiMember.firstname,
        middleName: apiMember.middlename || '',
        lastName: apiMember.lastname,
      },
      relationship: apiMember.relation,
      passport: isSaudi ? undefined : {
        ...baseIdentityData,
        passportNumber: apiMember.passport_number || '',
        issuingCountry: '', // Will need to get from country_id
        dateOfIssue: apiMember.issue_date || '',
        dateOfExpiration: apiMember.passport_expiry_date || '',
        // Ensure all identity fields are included
        passport_name: apiMember.passport_name || apiMember.firstname,
        passport_number: apiMember.passport_number || '',
        passport_expiry_date: apiMember.passport_expiry_date || '',
        issue_date: apiMember.issue_date || '',
        national_name: apiMember.national_name || apiMember.firstname,
        national_number: apiMember.national_number || '',
        national_expiry_date: apiMember.national_expiry_date || '',
        national_issue_date: apiMember.national_issue_date || '',
        iqama_name: apiMember.iqama_name || apiMember.firstname,
        iqama_number: apiMember.iqama_number || '',
        iqama_expiry_date: apiMember.iqama_expiry_date || '',
        iqama_issue_date: apiMember.iqama_issue_date || '',
        saudi_national: false
      },
      iqama: isSaudi ? {
        ...baseIdentityData,
        passportNumber: apiMember.iqama_number || apiMember.national_number || '',
        issuingCountry: '',
        dateOfIssue: apiMember.iqama_issue_date || apiMember.national_issue_date || '',
        dateOfExpiration: apiMember.iqama_expiry_date || apiMember.national_expiry_date || '',
        confirmation: true,
        // Ensure all identity fields are included
        passport_name: apiMember.passport_name || apiMember.firstname,
        passport_number: apiMember.passport_number || '',
        passport_expiry_date: apiMember.passport_expiry_date || '',
        issue_date: apiMember.issue_date || '',
        national_name: apiMember.national_name || apiMember.firstname,
        national_number: apiMember.national_number || '',
        national_expiry_date: apiMember.national_expiry_date || '',
        national_issue_date: apiMember.national_issue_date || '',
        iqama_name: apiMember.iqama_name || apiMember.firstname,
        iqama_number: apiMember.iqama_number || '',
        iqama_expiry_date: apiMember.iqama_expiry_date || '',
        iqama_issue_date: apiMember.iqama_issue_date || '',
        saudi_national: true
      } : undefined,
    };
  }

  /**
   * Convert local family member to API format
   */
  private convertLocalToApiFamilyMember(localMember: FamilyMember): any {
    // Map relation values to API expected values
    const relationMapping: { [key: string]: string } = {
      'father': 'father',
      'mother': 'mother',
      'brother': 'brother',
      'sister': 'sister',
      'son': 'son',
      'daughter': 'daughter',
      'wife': 'wife',
      'husband': 'husband'
    };

    // Map gender values to API expected format
    const genderMapping: { [key: string]: string } = {
      'male': 'Male',
      'female': 'Female',
      'Male': 'Male',
      'Female': 'Female'
    };

    const apiMember: any = {
      title: localMember.basic.title || '', // Ensure it's a string
      firstname: localMember.basic.firstName || '',
      middlename: localMember.basic.middleName || '',
      lastname: localMember.basic.lastName || '',
      relation: relationMapping[localMember.relationship] || localMember.relationship,
      gender: genderMapping[localMember.basic.gender] || localMember.basic.gender,
      date_of_birth: localMember.basic.dateOfBirth || '',
      is_saudi_national: localMember.iqama?.confirmation || false,
      phone_number: localMember.passport?.mobileNumber || localMember.iqama?.mobileNumber || '',
      email: localMember.passport?.emailAddress || localMember.iqama?.emailAddress || '',
      nationality: localMember.passport?.nationality || localMember.iqama?.nationality || '',
    };


    // Add passport information if available
    if (localMember.passport) {
      apiMember.passport_number = localMember.passport.passportNumber;
      apiMember.passport_expiry_date = localMember.passport.dateOfExpiration;
      apiMember.passport_name = `${localMember.passport.firstName} ${localMember.passport.lastName}`.trim();
      apiMember.issue_date = localMember.passport.dateOfIssue;
      // Note: passport_country_id would need to be resolved from issuingCountry
    }

    // Add iqama information if available
    if (localMember.iqama) {
      apiMember.iqama_number = localMember.iqama.passportNumber;
      apiMember.iqama_expiry_date = localMember.iqama.dateOfExpiration;
      apiMember.iqama_name = `${localMember.iqama.firstName} ${localMember.iqama.lastName}`.trim();
      apiMember.iqama_issue_date = localMember.iqama.dateOfIssue;
      // Note: iqama_country_id would need to be resolved
    }

    // Add national ID information if available
    if (localMember.passport?.nationality === 'Saudi' || localMember.iqama?.nationality === 'Saudi') {
      apiMember.national_name = `${localMember.basic.firstName} ${localMember.basic.lastName}`.trim();
      apiMember.national_number = localMember.iqama?.passportNumber || localMember.passport?.passportNumber;
      apiMember.national_expiry_date = localMember.iqama?.dateOfExpiration || localMember.passport?.dateOfExpiration;
      apiMember.national_issue_date = localMember.iqama?.dateOfIssue || localMember.passport?.dateOfIssue;
    }

    return apiMember;
  }

  private convertPassportDataToApi(passportData: any): any {

    // Map relation values to API expected values
    const relationMapping: { [key: string]: string } = {
      'father': 'father',
      'mother': 'mother',
      'brother': 'brother',
      'sister': 'sister',
      'son': 'son',
      'daughter': 'daughter',
      'wife': 'wife',
      'husband': 'husband'
    };

    // Map gender values to API expected format
    const genderMapping: { [key: string]: string } = {
      'male': 'Male',
      'female': 'Female',
      'Male': 'Male',
      'Female': 'Female'
    };

    const apiMember: any = {
      title: passportData.title || '',
      firstname: passportData.firstName || '',
      middlename: passportData.middleName || '',
      lastname: passportData.lastName || '',
      relation: relationMapping[passportData.relationship] || passportData.relationship,
      gender: genderMapping[passportData.gender] || passportData.gender,
      date_of_birth: passportData.dateOfBirth || '',
      is_saudi_national: passportData.saudi_national || false,
      phone_number: passportData.mobileNumber || '',
      email: passportData.emailAddress || '',
      nationality: passportData.nationality || '',

      // Passport fields
      passport_number: passportData.passport_number || '',
      passport_expiry_date: passportData.passport_expiry_date || '',
      passport_name: passportData.passport_name || '',
      issue_date: passportData.issue_date || '',
      passport_country_id: passportData.passport_country_id || null,

      // National ID fields (for Saudi nationals)
      national_name: passportData.national_name || '',
      national_number: passportData.national_number || '',
      national_expiry_date: passportData.national_expiry_date || '',
      national_issue_date: passportData.national_issue_date || '',

      // Iqama fields (for non-Saudi nationals)
      iqama_name: passportData.iqama_name || '',
      iqama_number: passportData.iqama_number || '',
      iqama_expiry_date: passportData.iqama_expiry_date || '',
      iqama_issue_date: passportData.iqama_issue_date || '',
      iqama_country_id: passportData.iqama_country_id || null,

      // Additional fields
      is_emergency_contact: passportData.is_emergency_contact || false,
      notes: passportData.notes || ''
    };

    return apiMember;
  }

  deleteFamilyMember(index: number) {
    const currentData = this.profileData();
    const familyMember = currentData.familyMembers[index];
    if (familyMember.id) {
      // Delete from API
      this.familyService.deleteFamilyMember(familyMember.id).pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          this.profileData.update(data => {
            const familyMembers = [...data.familyMembers];
            familyMembers.splice(index, 1);
            return { ...data, familyMembers };
          });
          this.snackbarService.success(this.translateService.instant('FAMILY_MEMBER_DELETED_SUCCESSFULLY'));
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Error deleting family member:', error);
          this.snackbarService.error(this.translateService.instant('FAMILY_MEMBER_DELETE_ERROR'));
        }
      });
    } else {
      // Remove from local array if no ID (not saved to API yet)
      this.profileData.update(data => {
        const familyMembers = [...data.familyMembers];
        familyMembers.splice(index, 1);
        return { ...data, familyMembers };
      });
      this.cdr.markForCheck();
    }
  }

  editFamilyMember(index: number) {
    this.editingMemberIndex.set(index);
    this.isEditMemberMode.set(true);
    this.isEditMode.set(true);
    // Update member data for component
    this.updateMemberDataForComponent();
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }

  addFamilyMember(data: any) {
    // Convert the passport data directly to API format
    const apiData = this.convertPassportDataToApi(data);

    const editingIndex = this.editingMemberIndex();
    const willUpdate = editingIndex > -1;

    if (willUpdate) {
      // Update existing family member
      const currentData = this.profileData();
      const familyMember = currentData.familyMembers[editingIndex];
      if (familyMember.id) {
        this.familyService.updateFamilyMember(familyMember.id, apiData).pipe(takeUntil(this.destroy$)).subscribe({
          next: (response: any) => {
            const updatedMember = response.data || response;
            this.profileData.update(data => {
              const familyMembers = [...data.familyMembers];
              familyMembers[editingIndex] = this.convertApiToLocalFamilyMember(updatedMember);
              return { ...data, familyMembers };
            });
            this.editingMemberIndex.set(-1);
            this.isEditMemberMode.set(false);
            this.isEditMode.set(false);
            this.snackbarService.success(this.translateService.instant('FAMILY_MEMBER_UPDATED_SUCCESSFULLY'));
            window.scrollTo(0, 0);
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Error updating family member:', error);
            this.snackbarService.error(this.translateService.instant('FAMILY_MEMBER_SAVE_ERROR'));
          }
        });
      } else {
        // Update local data if no ID
        this.profileData.update(currentProfileData => {
          const familyMembers = [...currentProfileData.familyMembers];
          familyMembers[editingIndex] = data;
          return { ...currentProfileData, familyMembers };
        });
        this.editingMemberIndex.set(-1);
        this.isEditMemberMode.set(false);
        this.isEditMode.set(false);
        window.scrollTo(0, 0);
        this.cdr.markForCheck();
      }
    } else {
      // Create new family member
      this.familyService.createFamilyMember(apiData).pipe(takeUntil(this.destroy$)).subscribe({
        next: (response: any) => {
          const newMember = response.data || response;
          this.profileData.update(data => ({
            ...data,
            familyMembers: [...data.familyMembers, this.convertApiToLocalFamilyMember(newMember)]
          }));
          this.isEditMemberMode.set(false);
          this.isEditMode.set(false);
          this.snackbarService.success(this.translateService.instant('FAMILY_MEMBER_ADDED_SUCCESSFULLY'));
          window.scrollTo(0, 0);
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Error creating family member:', error);
          this.snackbarService.error(this.translateService.instant('FAMILY_MEMBER_SAVE_ERROR'));
        }
      });
    }
  }

  // Property for member data to prevent infinite loops
  memberDataForComponent: FamilyMember = this.getDefaultMemberData();

  getMemberDataForComponent(): FamilyMember {
    const editingIndex = this.editingMemberIndex();
    const currentData = this.profileData();
    const data = editingIndex >= 0
      ? currentData.familyMembers[editingIndex]
      : this.getDefaultMemberData();

    return data;
  }

  updateMemberDataForComponent() {
    this.memberDataForComponent = this.getMemberDataForComponent();
  }

  getDefaultMemberData(): FamilyMember {
    return {
      basic: {
        completionPercentage: 0,
        gender: 'Male',
        dateOfBirth: '',
        role: '',
        title: '',
        firstName: '',
        middleName: '',
        lastName: '',
      },
      relationship: '',
      passport: {
        title: '',
        firstName: '',
        middleName: '',
        lastName: '',
        passportNumber: '',
        issuingCountry: '',
        dateOfIssue: '',
        dateOfExpiration: '',
        dateOfBirth: '',
        nationality: '',
        countryOfResidence: '',
        emailAddress: '',
        countryCode: '+966',
        mobileNumber: '',
        confirmation: false,
      },
      iqama: {
        title: '',
        firstName: '',
        middleName: '',
        lastName: '',
        passportNumber: '',
        issuingCountry: '',
        dateOfIssue: '',
        dateOfExpiration: '',
        dateOfBirth: '',
        nationality: '',
        countryOfResidence: '',
        emailAddress: '',
        countryCode: '+966',
        mobileNumber: '',
        confirmation: false,
      },
    };
  }

  // Edit preferences methods
  onPreferencesUpdated(updatedPreferences: Preferences) {
    this.profileData.update(data => ({ ...data, preferences: { ...updatedPreferences } }));
    this.isEditPreferencesMode.set(false);
    this.isEditMode.set(false);
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }

  onCancelEditPreferences() {
    this.isEditPreferencesMode.set(false);
    this.isEditMode.set(false);
    this.cdr.markForCheck();
  }

  onChangePass(newPass: string) {
    this.profileData.update(data => ({
      ...data,
      secrite: { ...data.secrite, password: newPass }
    }));
    this.isEditPassMode.set(false);
    this.isEditMode.set(false);
    this.cdr.markForCheck();
  }

  close() {
    this.isEditBasicMode.set(false);
    this.isEditPassportMode.set(false);
    this.isEditIqamaMode.set(false);
    this.isEditMemberMode.set(false);
    this.isEditPassMode.set(false);
    this.isEditPreferencesMode.set(false);
    this.isEditMode.set(false);
    this.editingIqamaIndex.set(-1);
    this.editingMemberIndex.set(-1);
    this.editingPassportIndex.set(-1);
    this.cdr.markForCheck();
  }

  passportDetailsForEdit = computed(() => {
    return this.getPassportDetailsForEdit();
  });






  editIdentity() {
    // Handle identity editing based on which identity data exists
    const currentProfile = this.userProfile();
    const profile = currentProfile?.profile;

    if (!profile) {
      return;
    }

    const hasPassportData = !!(profile.passport_name || profile.passport_number);
    const hasNationalData = !!(profile.national_name || profile.national_number);

    if (hasPassportData) {
      // Edit passport
      this.editPassport(0);
    } else if (hasNationalData) {
      // Edit national ID (uses same passport component)
      this.editPassport(0);
    } else {
      // Default to passport editing if no identity data exists
      this.editPassport(0);
    }

    this.cdr.markForCheck();
  }


  // TrackBy functions for *ngFor
  trackByFamilyMember(index: number, member: FamilyMember): any {
    return member.id || index;
  }

  loadTOTPStatus(): void {
    this.totpService.getTOTPStatus().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        if (response.success) {
          this.totpEnabled.set(response.enabled);
          this.cdr.markForCheck();
        }
      },
      error: (error) => {
        this.totpEnabled.set(false);
        this.cdr.markForCheck();
      }
    });
  }
}
