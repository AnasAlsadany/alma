import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  Output,
  ViewChild,
  ElementRef,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
} from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../shared/components/inputs/select-input/select-input.component';
import { GlobalService } from '../../../../core/services/global.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { ProfileService } from '../../profile.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { Subject, takeUntil } from 'rxjs';
import { TranslationService } from '../../../../core/services/lang.service';

@Component({
  selector: 'app-edit-company-profile',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    SelectInputComponent,
    TranslateModule,
  ],
  templateUrl: './edit-company-profile.component.html',
  styleUrl: './edit-company-profile.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class EditCompanyProfileComponent
  implements OnInit, OnChanges, OnDestroy {
  @Input() companyDetails: any = {};
  @Output() dataToParent = new EventEmitter<any>();
  @ViewChild('fileInput') fileInput!: ElementRef;

  profileForm!: FormGroup;
  originalDetails: any = {};
  logoPreview = signal<string | null>(null);
  selectedLogoFile: File | null = null;
  isEditingDarkLogo = signal<boolean>(false);
  private destroy$ = new Subject<void>();
  currentTheme = signal<string>('light');

  // Options for custom selectors
  countryOptions = signal<SelectOption[]>([]);

  currencyOptions: SelectOption[] = [
    { value: '1', label: 'SAR' },
  ];

  timezoneOptions: SelectOption[] = [
    { value: '1', label: 'UTC+0 (GMT)' },
  ];

  constructor(
    private fb: FormBuilder,
    private globalService: GlobalService,
    private snackbarService: SnackbarService,
    private profileService: ProfileService,
    private themeService: ThemeService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['companyDetails'] && this.profileForm) {
      this.updateFormWithData();
    }
  }

  ngOnInit() {
    // Initialize form with empty values first
    this.initializeForm();

    // Subscribe to theme changes
    this.themeService.theme$.pipe(takeUntil(this.destroy$)).subscribe((theme) => {
      this.currentTheme.set(theme);
      this.updateLogoPreview();
      this.cdr.markForCheck();
    });

    // Subscribe to logo URL changes to update preview
    this.profileForm.get('logoUrl_light')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateLogoPreview();
      this.cdr.markForCheck();
    });

    this.profileForm.get('logoUrl_dark')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateLogoPreview();
      this.cdr.markForCheck();
    });

    this.globalService.getCountries().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: any) => {
        let countriesData = null;
        if (Array.isArray(data)) {
          countriesData = data;
        } else if (data && data.data && Array.isArray(data.data)) {
          countriesData = data.data;
        }
        if (countriesData) {
          this.countryOptions.set(countriesData.map((country: any) => ({
            value: country.id,
            label: country.name,
          })));
        } else {
          this.countryOptions.set([]);
        }
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.countryOptions.set([]);
        this.cdr.markForCheck();
      },
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  updateLogoPreview() {
    const logoUrl = this.getCurrentLogoUrl();
    if (logoUrl) {
      this.logoPreview.set(logoUrl);
    } else {
      this.logoPreview.set(null);
    }
  }

  getCurrentLogoUrl(): string {
    if (this.isEditingDarkLogo()) {
      return this.profileForm.get('logoUrl_dark')?.value || '';
    } else {
      return this.profileForm.get('logoUrl_light')?.value || '';
    }
  }

  initializeForm() {
    this.profileForm = this.fb.group({
      corporateName: ['', [Validators.required, Validators.minLength(2)]],
      email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      phoneNumber: [
        '',
        [Validators.required, Validators.pattern(/^\+?[\d\s-()]+$/)],
      ],
      buildingNumber: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      streetName: ['', [Validators.required, Validators.minLength(2)]],
      district: ['', [Validators.required, Validators.minLength(2)]],
      city: ['', [Validators.required, Validators.minLength(2)]],
      postalCode: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
      unitNumber: [''],
      country: ['', [Validators.required]],
      currency: ['', [Validators.required]],
      timezone: ['', [Validators.required]],
      logoFile: [null],
      logoUrl_light: [null],
      logoUrl_dark: [null],
    });
  }

  updateFormWithData() {
    const corporateProfile = this.companyDetails?.profile || {};

    this.profileForm.patchValue({
      corporateName: corporateProfile.name || '',
      email: this.companyDetails?.user?.email || '',
      phoneNumber: corporateProfile.phone_number || '',
      buildingNumber: corporateProfile.building_number || '',
      streetName: corporateProfile.street_name || '',
      district: corporateProfile.district || '',
      city: corporateProfile.city_name || '',
      postalCode: corporateProfile.postal_code || '',
      unitNumber: corporateProfile.unit_number || '',
      country: corporateProfile.country_id || '',
      currency: corporateProfile.currency_id || '',
      timezone: corporateProfile.time_zone_id || '',
      logoUrl_light: corporateProfile.profile_picture_light_url || null,
      logoUrl_dark: corporateProfile.profile_picture_dark_url || null,
    });

    // Update logo preview based on current theme
    this.updateLogoPreview();
  }

  cancelEdit() {
    this.profileForm.patchValue(this.originalDetails);
    this.dataToParent.emit(null);
  }

  saveProfile() {
    if (this.profileForm.valid) {
      const formData = this.profileForm.getRawValue(); // Use getRawValue() to include disabled fields

      // Prepare the data for API
      const profileData = {
        name: formData.corporateName,
        email: formData.email,
        phone_number: formData.phoneNumber,
        building_number: formData.buildingNumber,
        street_name: formData.streetName,
        district: formData.district,
        city_name: formData.city,
        postal_code: formData.postalCode,
        unit_number: formData.unitNumber,
        country_id: formData.country,
        currency_id: formData.currency,
        time_zone_id: formData.timezone,
      };

      // Determine which API to use based on user role
      const userRole = this.companyDetails?.user?.role;
      let updateObservable;

      if (userRole === 'corporate_admin') {
        updateObservable =
          this.profileService.updateCorporateCompanyProfile(profileData);
      } else if (userRole === 'super_admin') {
        updateObservable =
          this.profileService.updateAlmaCompanyProfile(profileData);
      } else {
        this.snackbarService.error(
          this.translate.instant('INVALID_USER_ROLE_FOR_PROFILE_UPDATE')
        );
        return;
      }

      // First update the profile data
      updateObservable.pipe(takeUntil(this.destroy$)).subscribe({
        next: (response) => {
          // If there's a selected logo file, upload it after profile update
          if (this.selectedLogoFile) {
            this.uploadLogo();
          } else {
            // No logo to upload, complete the save process
            this.completeSaveProcess(formData);
          }
        },
        error: (error) => {
          this.snackbarService.error(
            error.message || this.translate.instant('ERROR_UPDATING_PROFILE')
          );
        },
      });
    } else {
      this.profileForm.markAllAsTouched();
      const errors = this.getFormErrors();
    }
  }

  private uploadLogo() {
    if (!this.selectedLogoFile) return;

    let logoUploadObservable;

    if (this.isEditingDarkLogo()) {
      logoUploadObservable = this.profileService.updateDarkCompanyLogo(
        this.selectedLogoFile
      );
    } else {
      logoUploadObservable = this.profileService.updateLightCompanyLogo(
        this.selectedLogoFile
      );
    }

    logoUploadObservable.pipe(takeUntil(this.destroy$)).subscribe({
      next: (res: any) => {
        this.snackbarService.success(
          res.message || this.translate.instant('LOGO_UPDATED_SUCCESSFULLY')
        );
        // Update the form with the new image URL
        if (this.isEditingDarkLogo() && res && res.profile_picture_dark) {
          this.profileForm.patchValue({
            logoUrl_dark: res.profile_picture_dark,
          });
        } else if (
          !this.isEditingDarkLogo() &&
          res &&
          res.profile_picture_light
        ) {
          this.profileForm.patchValue({
            logoUrl_light: res.profile_picture_light,
          });
        }
        // Complete the save process
        this.completeSaveProcess(this.profileForm.value);
      },
      error: (error) => {
        this.snackbarService.error(
          error.message || this.translate.instant('ERROR_UPLOADING_LOGO')
        );
        // Still complete the save process even if logo upload fails
        this.completeSaveProcess(this.profileForm.value);
      },
    });
  }

  private completeSaveProcess(formData: any) {
    this.snackbarService.success(
      this.translate.instant('PROFILE_UPDATED_SUCCESSFULLY')
    );
    this.originalDetails = { ...formData };
    this.dataToParent.emit(this.originalDetails);

    // Clear the selected file since it's now uploaded
    this.selectedLogoFile = null;

    // Refresh the profile data
    this.refreshProfileData();
    document.location.reload();
  }

  refreshProfileData() {
    this.profileService.getProfile().subscribe({
      next: (response) => {
        this.companyDetails = response;
        this.updateFormWithData();

        // REMOVED user_profile_data storage
      },
      error: (error) => {
        // Handle error silently or show user-friendly message
      },
    });
  }

  getFormErrors(): string[] {
    const errors: string[] = [];
    const form = this.profileForm;

    Object.keys(form.controls).forEach((key) => {
      const control = form.get(key);
      if (control && control.errors && control.touched) {
        if (control.errors['required']) {
          errors.push(
            `${this.getFieldDisplayName(key)} ${this.translate.instant(
              'IS_REQUIRED'
            )}`
          );
        } else if (control.errors['minlength']) {
          errors.push(
            `${this.getFieldDisplayName(key)} must be at least ${control.errors['minlength'].requiredLength
            } ${this.translate.instant('CHARACTERS')}`
          );
        } else if (control.errors['pattern']) {
          if (key === 'postalCode') {
            errors.push(
              `${this.getFieldDisplayName(key)} ${this.translate.instant(
                'MUST_BE_5_DIGITS'
              )}`
            );
          } else if (key === 'buildingNumber') {
            errors.push(
              `${this.getFieldDisplayName(key)} ${this.translate.instant(
                'MUST_CONTAIN_ONLY_NUMBERS'
              )}`
            );
          }
        }
      }
    });

    return errors;
  }

  getFieldDisplayName(key: string): string {
    const displayNames: { [key: string]: string } = {
      corporateName: this.translate.instant('CORPORATE_NAME'),
      buildingNumber: this.translate.instant('BUILDING_NUMBER'),
      streetName: this.translate.instant('STREET_NAME'),
      district: this.translate.instant('DISTRICT_NEIGHBORHOOD'),
      city: this.translate.instant('CITY_NAME'),
      postalCode: this.translate.instant('POSTAL_CODE'),
      unitNumber: this.translate.instant('UNIT_NUMBER'),
      country: this.translate.instant('COUNTRY'),
      currency: this.translate.instant('CURRENCY'),
      timezone: this.translate.instant('TIME_ZONE'),
    };
    return displayNames[key] || key;
  }

  // Helper method to check if a field has errors
  hasError(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.errors && field.touched);
  }

  // Helper method to get error message for a field
  getErrorMessage(fieldName: string): string {
    const field = this.profileForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} ${this.translate.instant(
          'IS_REQUIRED'
        )}`;
      } else if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${field.errors['minlength'].requiredLength
          } ${this.translate.instant('CHARACTERS')}`;
      } else if (field.errors['pattern']) {
        if (fieldName === 'postalCode') {
          return `${this.getFieldDisplayName(
            fieldName
          )} ${this.translate.instant('MUST_BE_5_DIGITS')}`;
        } else if (fieldName === 'buildingNumber') {
          return `${this.getFieldDisplayName(
            fieldName
          )} ${this.translate.instant('MUST_CONTAIN_ONLY_NUMBERS')}`;
        }
      }
    }
    return '';
  }

  // Logo upload methods
  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }

  toggleLogoMode() {
    this.isEditingDarkLogo.update(v => !v);
    // Clear current preview when switching modes
    this.logoPreview.set(null);
    this.selectedLogoFile = null;
    this.cdr.markForCheck();
    this.updateLogoPreview();
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.snackbarService.error(
          this.translate.instant('PLEASE_SELECT_A_VALID_IMAGE_FILE')
        );
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.snackbarService.error(
          this.translate.instant('FILE_SIZE_MUST_BE_LESS_THAN_5MB')
        );
        return;
      }

      this.selectedLogoFile = file;

      // Update form controls
      this.profileForm.patchValue({
        logoFile: file,
      });

      // Create preview only (don't upload yet)
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.logoPreview.set(e.target.result);
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    }
  }

  removeLogo() {
    this.logoPreview.set(null);
    this.selectedLogoFile = null;
    this.cdr.markForCheck();
    this.fileInput.nativeElement.value = '';

    // Update form controls
    this.profileForm.patchValue({
      logoFile: null,
      logoUrl_light: null,
      logoUrl_dark: null,
    });
  }
}
