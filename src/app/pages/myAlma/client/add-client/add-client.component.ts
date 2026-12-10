import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { ClientData, ClientFormComponent } from '../../../../feature/myAlma/client/client-form/client-form.component';
import { ClientService } from '../../../../feature/myAlma/client/services/client.service';
import { AuthService } from '../../../../feature/Auth/auth.service';
import { SnackbarService } from '../../../../shared/components/snackbar';
import { PasswordPopupComponent } from '../../../../shared/components/password-popup/password-popup.component';
import { IRegister, IRegisterResponse } from '../../../../config/auth-config.model';


@Component({
  selector: 'app-add-client',
  standalone: true,
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    ClientFormComponent,
    PasswordPopupComponent,
  ],
  templateUrl: './add-client.component.html',
  styleUrl: './add-client.component.css',
})
export class AddClientComponent {
  submitted = false;
  loading = false;
  showPasswordPopup = false;
  createdUserId: number | null = null;
  clientDataToCreate: ClientData | null = null;

  @ViewChild(ClientFormComponent, { static: false }) clientFormComponent!: ClientFormComponent;

  constructor(
    private router: Router,
    private clientService: ClientService,
    private authService: AuthService,
    private snackbarService: SnackbarService
  ) { }

  onFormSubmit(clientData: ClientData) {
    this.submitted = true;
    this.loading = true;

    this.clientDataToCreate = clientData;

    this.showPasswordPopup = true;
  }

  onPasswordSubmitted(passwordData: { password: string; password_confirmation: string }): void {
    this.showPasswordPopup = false;
    this.createCorporateProfile(passwordData);
  }

  onPasswordCancelled(): void {
    this.showPasswordPopup = false;
    this.loading = false;
  }



  private createCorporateProfile(passwordData: { password: string; password_confirmation: string }): void {
    if (!this.clientDataToCreate || !passwordData) return;

    // Create FormData for file uploads
    const formDataToSend = new FormData();

    // Add registration data - User fields
    formDataToSend.append('password', passwordData.password);
    formDataToSend.append('password_confirmation', passwordData.password_confirmation);
    formDataToSend.append('role', 'corporate_admin');
    formDataToSend.append('name', `${this.clientDataToCreate.firstName || ''} ${this.clientDataToCreate.lastName || ''}`.trim());
    formDataToSend.append('phone_number', this.clientDataToCreate.mobileNumber || '');

    // Add corporate data with correct field names - Corporate fields
    formDataToSend.append('corporate_name', this.clientDataToCreate.name || this.clientDataToCreate.corporateName || '');
    formDataToSend.append('email', this.clientDataToCreate.email || this.clientDataToCreate.corporateEmail || '');
    formDataToSend.append('currency', this.clientDataToCreate.currency_id || '');
    formDataToSend.append('currency_id', this.clientDataToCreate.currency_id || '');
    formDataToSend.append('language', 'en');
    formDataToSend.append('time_zone_id', '1');

    // Add address fields
    formDataToSend.append('building_number', this.clientDataToCreate.building_number || '');
    formDataToSend.append('street_name', this.clientDataToCreate.street_name || '');
    formDataToSend.append('district', this.clientDataToCreate.district || '');
    formDataToSend.append('city_name', this.clientDataToCreate.city_name || '');
    formDataToSend.append('postal_code', this.clientDataToCreate.postal_code || '');
    formDataToSend.append('unit_number', this.clientDataToCreate.unit_number || '');
    formDataToSend.append('country_id', this.clientDataToCreate.country_id || '');
    formDataToSend.append('title_id', this.clientDataToCreate.title || '');

    // Add corporate remark with correct field name
    formDataToSend.append('corporate_remark', this.clientDataToCreate.corporateRemark || '');
    formDataToSend.append('reg_code', this.clientDataToCreate.reg_code || '');

    // Add additional form fields that might be needed
    Object.keys(this.clientDataToCreate).forEach(key => {
      if (this.clientDataToCreate![key as keyof ClientData] !== null && this.clientDataToCreate![key as keyof ClientData] !== undefined) {
        if (key === 'services' || key === 'autoTicketingServices' || key === 'notepadEntries') {
          formDataToSend.append(key, JSON.stringify(this.clientDataToCreate![key as keyof ClientData]));
        } else if (key === 'selectedLogo' || key === 'selectedBackgroundFile' || key === 'profile_picture_light' || key === 'profile_picture_dark') {
          // Skip logo files - they will be uploaded separately after user creation
          return;
        } else {
          // Only append if not already added above
          if (!formDataToSend.has(key)) {
            formDataToSend.append(key, String(this.clientDataToCreate![key as keyof ClientData]));
          }
        }
      }
    });

    this.clientService.createCorporate(formDataToSend as any).subscribe({
      next: (response) => {
        // Check if user was created successfully and has an ID
        if (response && response.user && response.user.id) {
          this.createdUserId = response.user.id;

          // Upload logos after user creation
          if (this.createdUserId) {
            this.uploadLogosAfterCreation(this.createdUserId);
          }
        } else {
          this.loading = false;
          this.snackbarService.success('Corporate profile created successfully');
          this.router.navigate(['alma/client']);
        }
      },
      error: (error) => {
        this.loading = false;
        this.snackbarService.error(error.error?.message || error.message || 'Failed to create corporate profile');
      }
    });
  }

  private uploadLogosAfterCreation(userId: number): void {
    if (!this.clientDataToCreate) {
      this.loading = false;
      this.snackbarService.success('Corporate profile created successfully');
      this.router.navigate(['alma/client']);
      return;
    }

    const uploadPromises: Promise<any>[] = [];

    // Upload light logo if exists and is a File
    if (this.clientDataToCreate.profile_picture_light instanceof File) {
      const lightLogoPromise = this.clientService.uploadLightLogo(userId.toString(), this.clientDataToCreate.profile_picture_light).toPromise();
      uploadPromises.push(lightLogoPromise);
    }

    // Upload dark logo if exists and is a File
    if (this.clientDataToCreate.profile_picture_dark instanceof File) {
      const darkLogoPromise = this.clientService.uploadDarkLogo(userId.toString(), this.clientDataToCreate.profile_picture_dark).toPromise();
      uploadPromises.push(darkLogoPromise);
    }

    // Wait for all uploads to complete
    if (uploadPromises.length > 0) {
      Promise.all(uploadPromises)
        .then((results) => {
          this.loading = false;
          this.snackbarService.success('Corporate profile and logos created successfully');
          this.router.navigate(['alma/client']);
        })
        .catch((error) => {
          this.loading = false;
          this.snackbarService.warning('Corporate profile created but logo upload failed');
          this.router.navigate(['alma/client']);
        });
    } else {
      // No logos to upload
      this.loading = false;
      this.snackbarService.success('Corporate profile created successfully');
      this.router.navigate(['alma/client']);
    }
  }

  onFormCancel() {
    this.submitted = false;
    this.router.navigate(['alma/client']);
  }

  triggerFormSubmit() {
    if (this.clientFormComponent) {
      this.clientFormComponent.onSubmit();
    }
  }
}
