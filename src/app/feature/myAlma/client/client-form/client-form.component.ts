import { Component, ViewChild, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { BasicDetailsComponent } from '../../../../feature/myAlma/client/add-client/basic-details/basic-details.component';
import { ServicesComponent } from '../../../../feature/myAlma/client/add-client/services/services.component';
import { AutoTicketingComponent } from '../../../../feature/myAlma/client/add-client/auto-ticketing/auto-ticketing.component';
import { NotepadComponent } from '../../../../feature/myAlma/client/add-client/notepad/notepad.component';
import { InvitiationEmailComponent } from '../../../../feature/myAlma/client/add-client/invitiation-email/invitiation-email.component';
import { AuthSettingComponent } from '../../../../feature/myAlma/client/add-client/auth-setting/auth-setting.component';
import { ClientService } from '../services/client.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { BrandingLogoComponent } from "../add-client/branding-logo/branding-logo.component";

export interface ClientData {
  // Basic Details
  user_id?: number; // User ID for API submission
  corporate_id?: number; // Corporate ID for API submission
  title?: string;
  firstName?: string;
  lastName?: string;
  countryCode?: string;
  mobileNumber?: string;

  // Corporate Details - Updated to match form fields
  name?: string; // Corporate name
  email?: string; // Corporate email
  corporateName?: string; // Keep for backward compatibility
  corporateEmail?: string; // Keep for backward compatibility
  buildingNumber?: string; // Keep for backward compatibility
  streetName?: string; // Keep for backward compatibility
  district?: string;
  cityName?: string; // Keep for backward compatibility
  postalCode?: string; // Keep for backward compatibility
  unitNumber?: string; // Keep for backward compatibility
  country?: string; // Keep for backward compatibility
  currency?: string; // Keep for backward compatibility
  corporateRemark?: string;
  reg_code?: string;

  // Form field names (matching the actual form controls)
  building_number?: string;
  street_name?: string;
  city_name?: string;
  postal_code?: string;
  unit_number?: string;
  country_id?: string;
  currency_id?: string;

  // Payment Type
  bookingType?: string;
  serviceType?: string;
  paymentForm?: string;
  limit?: number;
  paymentRemark?: string;

  // Services
  services?: any[];
  restrictEmployees?: boolean;

  // Auto Ticketing
  autoTicketingServices?: any[];
  displayPricing?: boolean;

  // Notepad
  notepadEntries?: any[];

  // Invitation Email
  invitationEmailDisabled?: boolean;
  showFairOnly?: boolean;

  // Branding Logo (separate from auth settings)
  profile_picture_light?: File | string | null;
  profile_picture_dark?: File | string | null;

  // Auth Setting - Content
  content?: string;
  contentTitle?: string;

  // Auth Setting - Background Image
  selectedBackgroundFile?: File | null;
}

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [
    CommonModule,
    BasicDetailsComponent,
    ReactiveFormsModule,
    ServicesComponent,
    AutoTicketingComponent,
    NotepadComponent,
    InvitiationEmailComponent,

    BrandingLogoComponent
],
  templateUrl: './client-form.component.html',
  styleUrl: './client-form.component.css'
})
export class ClientFormComponent implements OnInit, OnChanges {
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() clientData: ClientData | null = null;
  @Input() submitted: boolean = false;
  @Input() loading: boolean = false;

  @Output() formSubmit = new EventEmitter<ClientData>();
  @Output() formCancel = new EventEmitter<void>();

  clientForm!: FormGroup;

  // ViewChild references to access child components
  @ViewChild(BasicDetailsComponent, { static: false }) basicDetailsComponent!: BasicDetailsComponent;
  @ViewChild(ServicesComponent, { static: false }) servicesComponent!: ServicesComponent;
  @ViewChild(AutoTicketingComponent, { static: false }) autoTicketingComponent!: AutoTicketingComponent;
  @ViewChild(NotepadComponent, { static: false }) notepadComponent!: NotepadComponent;
  @ViewChild(InvitiationEmailComponent, { static: false }) invitationEmailComponent!: InvitiationEmailComponent;
  // @ViewChild(AuthSettingComponent, { static: false }) authSettingComponent!: AuthSettingComponent;
  @ViewChild(BrandingLogoComponent, { static: false }) brandingLogoComponent!: BrandingLogoComponent;

  constructor(private fb: FormBuilder , private clientService: ClientService, private snackbarService: SnackbarService) {
    this.initForm();
  }

  ngOnInit() {
    if (this.mode === 'edit' && this.clientData) {
      this.loadClientData();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['clientData'] && this.clientData && this.mode === 'edit') {
      this.loadClientData();
    }
  }

  initForm() {
    this.clientForm = this.fb.group({
      // Basic Details
      title: ['', [Validators.required]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      // middleName: ['', [Validators.required]],
      countryCode: ['+966', [Validators.required]],
      mobileNumber: ['', [Validators.required, this.saudiPhoneValidator.bind(this)]],

      // Corporate Details - Updated to match validation rules
      //user_id: ['', [Validators.required]],
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      currency_id: ['', [Validators.required]],
      language: ['en', [Validators.required]],
      time_zone_id: ['1', [Validators.required]],
      building_number: ['', [Validators.required]],
      street_name: ['', [Validators.required]],
      district: ['', [Validators.required]],
      city_name: ['', [Validators.required]],
      postal_code: ['', [Validators.required]],
      unit_number: ['', [Validators.required]],
      country_id: ['', [Validators.required]],
      corporateRemark: [''],
      reg_code: ['', [Validators.required]],


      // Payment Type
      bookingType: ['all', [Validators.required]],
      serviceType: ['all', [Validators.required]],
      paymentForm: ['', [Validators.required]],
      limit: ['', [Validators.required, Validators.min(0)]],
      paymentRemark: ['', [Validators.required]],

      // Services
      services: [[]],
      restrictEmployees: [false],

      // Auto Ticketing
      autoTicketingServices: [[]],
      displayPricing: [false],

      // Notepad
      notepadEntries: [[]],

      // Invitation Email
      invitationEmailDisabled: [false],
      showFairOnly: [false],

      // Branding Logo (separate from auth settings)
      profile_picture_light: [null, [Validators.required]],
      profile_picture_dark: [null, [Validators.required]],

      // Auth Setting - Content
      // content: [''],
      // contentTitle: [''],

      // Auth Setting - Background Image
      // selectedBackgroundFile: [null]

    });

    // Re-validate mobile number when country code changes
    this.clientForm.get('countryCode')?.valueChanges.subscribe(() => {
      this.clientForm.get('mobileNumber')?.updateValueAndValidity();
    });
  }

  private loadClientData() {
    if (this.clientData) {
      this.clientForm.patchValue(this.clientData);

      setTimeout(() => {
        this.loadChildComponentsData();
      }, 100);
    }
  }

  private loadChildComponentsData() {
    if (!this.clientData) return;

    // Load Services data
    if (this.servicesComponent && this.clientData.services) {
      this.servicesComponent.services = this.clientData.services;
      this.servicesComponent.restrictEmployees = this.clientData.restrictEmployees || false;
    }

    // Load Auto Ticketing data
    if (this.autoTicketingComponent && this.clientData.autoTicketingServices) {
      this.autoTicketingComponent.autoTicketingServices = this.clientData.autoTicketingServices;
      this.autoTicketingComponent.displayPricingForm.patchValue({
        displayPricing: this.clientData.displayPricing || false
      });
    }

    // Load Notepad data
    if (this.notepadComponent && this.clientData.notepadEntries) {
      // Clear existing forms
      this.notepadComponent.notepadForms = [];

      // Load first entry into main form
      if (this.clientData.notepadEntries.length > 0) {
        const firstEntry = this.clientData.notepadEntries[0];
        this.notepadComponent.notepadForm.patchValue({
          selectedModule: firstEntry.selectedModule,
          gdcCode: firstEntry.gdcCode
        });
      }

      // Load additional entries
      for (let i = 1; i < this.clientData.notepadEntries.length; i++) {
        const entry = this.clientData.notepadEntries[i];
        const notepadForm = this.fb.group({
          selectedModule: [entry.selectedModule],
          gdcCode: [entry.gdcCode]
        });
        this.notepadComponent.notepadForms.push(notepadForm);
      }
    }

    // Load Invitation Email data
    if (this.invitationEmailComponent) {
      this.invitationEmailComponent.invitationEmailDisabled = this.clientData.invitationEmailDisabled || false;
      this.invitationEmailComponent.showFairOnly = this.clientData.showFairOnly || false;
    }

    // Load Branding Logo data
      if (this.brandingLogoComponent) {
        // Check if the logo data is a URL (string) or File object
        const lightLogo = this.clientData.profile_picture_light;
        const darkLogo = this.clientData.profile_picture_dark;

        if (typeof lightLogo === 'string' || typeof darkLogo === 'string') {
          // Load existing logo URLs
          this.brandingLogoComponent.loadExistingLogos(
            typeof lightLogo === 'string' ? lightLogo : undefined,
            typeof darkLogo === 'string' ? darkLogo : undefined
          );
        } else {
          // Set File objects directly
          this.brandingLogoComponent.selectedLogo = lightLogo || null;
          this.brandingLogoComponent.selectedDarkLogo = darkLogo || null;
        }
      }
    // Load Auth Setting data
    // this.loadAuthSettingData();
  }

  // private loadAuthSettingData() {
  //   if (!this.clientData || !this.authSettingComponent) return;

  //   // Load Branding Logo data
  //   if (this.authSettingComponent.brandingLogoComponent) {
  //     this.authSettingComponent.brandingLogoComponent.companyTitleEnabled = this.clientData.companyTitleEnabled || true;
  //     this.authSettingComponent.brandingLogoComponent.companyTitle = this.clientData.companyTitle || '';
  //     // Note: File objects can't be directly loaded, they would need to be handled differently
  //   }

  //   // Load Content data
  //   if (this.authSettingComponent.contentComponent) {
  //     this.authSettingComponent.contentComponent.content = this.clientData.content || '';
  //     this.authSettingComponent.contentComponent.contentTitle = this.clientData.contentTitle || '';
  //   }

  //   // Load Background Image data
  //   if (this.authSettingComponent.backgroundImageComponent) {
  //     // Note: File objects can't be directly loaded, they would need to be handled differently

  //   }
  // }

  onSubmit() {
    // Mark all form fields as touched to show validation errors
    this.markAllFieldsAsTouched();

    this.collectAllFormData();

    if (this.clientForm.valid) {
      const formData = this.clientForm.value;

      if (this.mode === 'edit') {
        // In edit mode, emit the form data to parent component for handling
        this.formSubmit.emit(formData);
      } else {
        // In add mode, emit the form data to parent component for two-step process
        this.formSubmit.emit(formData);
      }
    }
  }

  onCancel() {
    this.formCancel.emit();
  }

  private collectAllFormData() {
    // Collect data from Services component
    if (this.servicesComponent) {
      this.clientForm.patchValue({
        services: this.servicesComponent.services,
        restrictEmployees: this.servicesComponent.restrictEmployees
      });
    }

    // Collect data from Auto Ticketing component
    if (this.autoTicketingComponent) {
      this.clientForm.patchValue({
        autoTicketingServices: this.autoTicketingComponent.autoTicketingServices,
        displayPricing: this.autoTicketingComponent.displayPricingForm.get('displayPricing')?.value
      });
    }

    // Collect data from Notepad component
    if (this.notepadComponent) {
      const notepadEntries = [
        {
          selectedModule: this.notepadComponent.notepadForm.get('selectedModule')?.value,
          gdcCode: this.notepadComponent.notepadForm.get('gdcCode')?.value
        },
        ...this.notepadComponent.notepadForms.map(form => ({
          selectedModule: form.get('selectedModule')?.value,
          gdcCode: form.get('gdcCode')?.value
        }))
      ];
      this.clientForm.patchValue({
        notepadEntries: notepadEntries
      });
    }

    // Collect data from Invitation Email component
    if (this.invitationEmailComponent) {
      this.clientForm.patchValue({
        invitationEmailDisabled: this.invitationEmailComponent.invitationEmailDisabled,
        showFairOnly: this.invitationEmailComponent.showFairOnly
      });
    }

    // Collect data from Branding Logo component
    this.collectBrandingLogoData();
  }

  private collectBrandingLogoData() {
    // Collect data from BrandingLogoComponent
    if (this.brandingLogoComponent) {
      this.clientForm.patchValue({
        profile_picture_light: this.brandingLogoComponent.selectedLogo,
        profile_picture_dark: this.brandingLogoComponent.selectedDarkLogo
      });
    }
  }

  // private collectAuthSettingData() {
  //   // Collect data from AuthSettingComponent child components
  //   if (this.authSettingComponent) {
  //     // Collect Branding Logo data
  //     if (this.authSettingComponent.brandingLogoComponent) {
  //       this.clientForm.patchValue({
  //         selectedLogo: this.authSettingComponent.brandingLogoComponent.selectedLogo,
  //         companyTitleEnabled: this.authSettingComponent.brandingLogoComponent.companyTitleEnabled,
  //         companyTitle: this.authSettingComponent.brandingLogoComponent.companyTitle
  //       });
  //     }

  //     // Collect Content data
  //     if (this.authSettingComponent.contentComponent) {
  //       this.clientForm.patchValue({
  //         content: this.authSettingComponent.contentComponent.content,
  //         contentTitle: this.authSettingComponent.contentComponent.contentTitle
  //       });
  //     }

  //     // Collect Background Image data
  //     if (this.authSettingComponent.backgroundImageComponent) {
  //       this.clientForm.patchValue({
  //         selectedBackgroundFile: this.authSettingComponent.backgroundImageComponent.selectedFile
  //       });
  //     }
  //   }
  // }

  private getFormErrors() {
    const errors: any = {};
    Object.keys(this.clientForm.controls).forEach(key => {
      const control = this.clientForm.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }

  // Public method to get form for external access
  getForm(): FormGroup {
    return this.clientForm;
  }

  // Public method to reset form
  resetForm() {
    this.clientForm.reset();
    this.initForm();
  }

  // Mark all form fields as touched to show validation errors
  private markAllFieldsAsTouched(): void {
    // Mark the main form as touched
    this.clientForm.markAllAsTouched();

    // Mark child component forms as touched if they exist
    if (this.basicDetailsComponent?.form) {
      this.basicDetailsComponent.form.markAllAsTouched();
    }
    if (this.servicesComponent?.form) {
      this.servicesComponent.form.markAllAsTouched();
    }
    if (this.autoTicketingComponent?.form) {
      this.autoTicketingComponent.form.markAllAsTouched();
    }
    if (this.notepadComponent?.form) {
      this.notepadComponent.form.markAllAsTouched();
    }
    if (this.invitationEmailComponent?.form) {
      this.invitationEmailComponent.form.markAllAsTouched();
    }
    // if (this.authSettingComponent?.form) {
    //   this.authSettingComponent.form.markAllAsTouched();
    // }
    if (this.brandingLogoComponent?.form) {
      this.brandingLogoComponent.form.markAllAsTouched();
    }
  }

  getDetailedFormErrors() {
    const errors: any = {};
    Object.keys(this.clientForm.controls).forEach(key => {
      const control = this.clientForm.get(key);
      if (control && control.errors) {
        errors[key] = {
          value: control.value,
          errors: control.errors,
          status: control.status
        };
      }
    });
    return errors;
  }

  // Custom validator for Saudi phone number
  private saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null; // Don't validate empty values (required validator handles that)
    }

    const phoneValue = control.value.toString().trim();

    // Get the country code from the form
    const countryCode = this.clientForm?.get('countryCode')?.value || '+966';

    // Remove all spaces, dashes, and parentheses for validation
    const cleanedPhone = phoneValue.replace(/[\s\-\(\)]/g, '');

    // Check if country code is +966
    if (countryCode === '+966') {
      // For Saudi numbers, must be exactly 9 digits starting with 5
      if (!/^5[0-9]{8}$/.test(cleanedPhone)) {
        return { saudiPhoneInvalid: true };
      }
    } else {
      // For other country codes, just validate it's a valid phone format
      if (!/^[0-9]{7,15}$/.test(cleanedPhone)) {
        return { phoneInvalid: true };
      }
    }

    return null;
  }
}
