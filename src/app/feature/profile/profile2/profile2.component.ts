import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
  computed,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EditBasicComponent } from './edit/basic/edit-basic.component';
import { EditPassportComponent } from './edit/passport/edit-passport.component';
import { EditPreferencesComponent } from './edit/preferences/edit-preferences.component';
import { PasswordComponent } from './edit/password/password.component';
import { MemberComponent } from './edit/member/member.component';
import { ProfileService } from '../profile.service';
import { FamilyService, FamilyMember as ApiFamilyMember } from '../services/family.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GlobalService } from '../../../core/services/global.service';
import { SnackbarService } from '../../../shared/components/snackbar';
import { AuthService } from '../../Auth/auth.service';
import { TOTPService } from '../../Auth/services/totp.service';
import { ProfileSidebarComponent } from './sections/profile-sidebar/profile-sidebar.component';
import { ProfileMainDetailsComponent } from './sections/profile-main-details/profile-main-details.component';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { FamilyMember, Preferences, ProfileData } from './interfaces/profile.interface';
@Component({
  selector: 'app-profile2',
  standalone: true,
  imports: [
    EditBasicComponent,
    EditPassportComponent,
    EditPreferencesComponent,
    PasswordComponent,
    MemberComponent,
    TranslateModule,
    PageHeadComponent,
    ProfileSidebarComponent,
    ProfileMainDetailsComponent
  ],
  templateUrl: './profile2.component.html',
  styleUrl: './profile2.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile2Component implements OnInit {
  iqamas = signal<any[]>([]);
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly profileService = inject(ProfileService);
  private readonly familyService = inject(FamilyService);
  private readonly globalService = inject(GlobalService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly authService = inject(AuthService);
  private readonly translateService = inject(TranslateService);
  private readonly totpService = inject(TOTPService);
  private readonly cdr = inject(ChangeDetectorRef);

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

  ngOnInit() {
    this.loadProfileData();
    this.loadTOTPStatus();
    this.loadFamilyMembersApi();
  }
  loadFamilyMembersApi() {
    this.familyService.getAllFamilyMembers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response: any) => {
        let familyMembers: ApiFamilyMember[] = [];
        if (Array.isArray(response)) {
          familyMembers = response;
        } else if (response && response.success && response.data && Array.isArray(response.data)) {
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
    this.profileService.getProfile().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((res) => {
      this.userProfile.set(res);
      const profile = res?.profile;
      this.iqamas.set(profile?.iqamas || []);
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
  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        return;
      }
      this.profileData.update(data => ({ ...data, logoFile: file }));
      const reader = new FileReader();
      reader.onload = (e: any) => {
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
      this.globalService.changeAuthUserPicture(file).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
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
      this.editingMemberIndex.set(-1);
      this.updateMemberDataForComponent();
    }
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }
  onCancelEdit() {
    this.close();
  }
  logout() {
    this.authService.logout();
  }
  editPassport(index: number) {
    this.editingPassportIndex.set(index);
    this.isEditPassportMode.set(true);
    this.isEditMode.set(true);
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }
  editIqama(index?: number) {
    if (index !== undefined) {
      this.editingIqamaIndex.set(index);
    }
    this.isEditIqamaMode.set(true);
    this.isEditMode.set(true);
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }
  onPassportDetailsUpdated(updatedDetails: any) {
    const currentProfile = this.userProfile();
    const profile = currentProfile?.profile;
    const profileData = {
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
    this.profileService.updateStaffProfile(profileData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response) => {
        this.profileService.getProfile().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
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
  getDefaultPassportDetails() {
    return {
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
      let identityType = profile.identity || 'passport';
      const hasPassportData = !!(profile.passport_name || profile.passport_number);
      const hasNationalData = !!(profile.national_name || profile.national_number);
      if (!profile.identity) {
        if (hasPassportData) {
          identityType = 'passport';
        } else if (hasNationalData) {
          identityType = 'national_id';
        }
      }
      return {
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
  private convertApiToLocalFamilyMember(apiMember: ApiFamilyMember): FamilyMember {
    const isSaudi = apiMember.nationality === 'Saudi Arabia' || apiMember.nationality === 'Saudi' || apiMember.is_saudi_national;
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
        issuingCountry: '',
        dateOfIssue: apiMember.issue_date || '',
        dateOfExpiration: apiMember.passport_expiry_date || '',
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
  private convertPassportDataToApi(passportData: any): any {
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
      passport_number: passportData.passport_number || '',
      passport_expiry_date: passportData.passport_expiry_date || '',
      passport_name: passportData.passport_name || '',
      issue_date: passportData.issue_date || '',
      passport_country_id: passportData.passport_country_id || null,
      national_name: passportData.national_name || '',
      national_number: passportData.national_number || '',
      national_expiry_date: passportData.national_expiry_date || '',
      national_issue_date: passportData.national_issue_date || '',
      iqama_name: passportData.iqama_name || '',
      iqama_number: passportData.iqama_number || '',
      iqama_expiry_date: passportData.iqama_expiry_date || '',
      iqama_issue_date: passportData.iqama_issue_date || '',
      iqama_country_id: passportData.iqama_country_id || null,
      is_emergency_contact: passportData.is_emergency_contact || false,
      notes: passportData.notes || ''
    };
    return apiMember;
  }
  deleteFamilyMember(index: number) {
    const currentData = this.profileData();
    const familyMember = currentData.familyMembers[index];
    if (familyMember.id) {
      this.familyService.deleteFamilyMember(familyMember.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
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
    this.updateMemberDataForComponent();
    window.scrollTo(0, 0);
    this.cdr.markForCheck();
  }
  addFamilyMember(data: any) {
    const apiData = this.convertPassportDataToApi(data);
    const editingIndex = this.editingMemberIndex();
    const willUpdate = editingIndex > -1;
    if (willUpdate) {
      const currentData = this.profileData();
      const familyMember = currentData.familyMembers[editingIndex];
      if (familyMember.id) {
        this.familyService.updateFamilyMember(familyMember.id, apiData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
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
      this.familyService.createFamilyMember(apiData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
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
    const currentProfile = this.userProfile();
    const profile = currentProfile?.profile;
    if (!profile) {
      return;
    }
    const hasPassportData = !!(profile.passport_name || profile.passport_number);
    const hasNationalData = !!(profile.national_name || profile.national_number);
    if (hasPassportData) {
      this.editPassport(0);
    } else if (hasNationalData) {
      this.editPassport(0);
    } else {
      this.editPassport(0);
    }
    this.cdr.markForCheck();
  }
  loadTOTPStatus(): void {
    this.totpService.getTOTPStatus().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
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
