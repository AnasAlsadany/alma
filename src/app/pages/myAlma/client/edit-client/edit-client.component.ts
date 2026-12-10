import { Component, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import {
  ClientFormComponent,
  ClientData,
} from '../../../../feature/myAlma/client/client-form/client-form.component';
import { ClientService } from '../../../../feature/myAlma/client/services/client.service';
import { SnackbarService } from '../../../../shared/components/snackbar';
import { CreateCorporateRequest } from '../../../../config/corporate.interface';
import { GlobalService } from '../../../../core/services/global.service';

@Component({
  selector: 'app-edit-client',
  standalone: true,
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    ClientFormComponent,
  ],
  templateUrl: './edit-client.component.html',
  styleUrl: './edit-client.component.css',
})
export class EditClientComponent implements OnInit {
  submitted = false;
  loading = false;
  clientId: string | null = null;
  clientData: any | null = null;
  corporateDetailsName: string = '';
  titles: any[] = [];
  @ViewChild(ClientFormComponent, { static: false })
  clientFormComponent!: ClientFormComponent;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private clientService: ClientService,
    private snackbarService: SnackbarService,
    private globalService: GlobalService
  ) { }

  CorporateDetailsName(name: string) {
    this.corporateDetailsName = name;
  }

  ngOnInit() {
    this.clientId = this.route.snapshot.paramMap.get('id');

    if (this.clientId) {
      this.loadClientData();
    } else {
      this.router.navigate(['alma/client']);
    }

    this.globalService.getTitle().subscribe({
      next: (data: any) => {
        this.titles = data.data || [];
      },
      error: (error) => {
        this.titles = [];
      },
    });
  }

  private loadClientData() {
    this.loading = false;

    this.clientService.getCorporateById(Number(this.clientId)).subscribe({
      next: (client) => {
        this.clientData = this.transformApiResponseToClientData(client);
        this.corporateDetailsName = this.clientData?.name;
        this.loading = false;
      },
      error: (error) => {
        this.snackbarService.error(error.message);
        this.loading = false;
        this.router.navigate(['alma/client']);
      },
    });
  }

  getTitleName(titleId: number): string {
    if (
      !this.titles ||
      !Array.isArray(this.titles) ||
      this.titles.length === 0
    ) {
      return titleId ? `Title ID: ${titleId}` : '';
    }
    const title = this.titles.find((t: any) => t.id === titleId);
    return title ? title.name : `Title ID: ${titleId}`;
  }

  private transformApiResponseToClientData(apiResponse: any): ClientData {
    const corporateId = apiResponse.data?.id;
    const userId =
      apiResponse.data?.corporate_profile?.user_id ||
      apiResponse.data?.user_id ||
      apiResponse.data?.user?.id ||
      apiResponse.data?.id;

    const phoneNumber = apiResponse.data?.phone_number || '';
    let countryCode = '+966'; // Default
    let mobileNumber = phoneNumber;

    if (phoneNumber && phoneNumber.trim().startsWith('+')) {
      const parts = phoneNumber.trim().split(/\s+/);
      if (parts.length > 1) {
        countryCode = parts[0];
        mobileNumber = parts.slice(1).join(' ');
      } else {
        const match = phoneNumber.match(/^(\+\d{1,4})(\d+)$/);
        if (match) {
          countryCode = match[1];
          mobileNumber = match[2];
        } else {
          mobileNumber = phoneNumber.replace(/^\+966/, '').trim();
        }
      }
    }

    const transformedData = {
      corporate_id: corporateId,
      user_id: userId,
      title: (apiResponse.data.corporate_profile?.title_id || apiResponse.data.title_id)?.toString() || '',
      firstName: apiResponse.data.name?.split(' ')[0] || '',
      lastName: apiResponse.data.name?.split(' ').slice(1).join(' ') || '',
      countryCode: countryCode,
      mobileNumber: mobileNumber,

      name: apiResponse.data.corporate_profile.name || '',
      email: apiResponse.data.email || '',
      building_number: apiResponse.data.corporate_profile.building_number || '',
      street_name: apiResponse.data.corporate_profile.street_name || '',
      district: apiResponse.data.corporate_profile.district || '',
      city_name: apiResponse.data.corporate_profile.city_name || '',
      postal_code: apiResponse.data.corporate_profile.postal_code || '',
      unit_number: apiResponse.data.corporate_profile.unit_number || '',
      country_id:
        apiResponse.data.corporate_profile.country_id?.toString() || '',
      currency_id:
        apiResponse.data.corporate_profile.currency_id?.toString() || '',
      corporateRemark: apiResponse.data.corporate_profile.remark || '',
      // reg_code قد تأتي من corporate_profile أو من الكيان الرئيسي (user/corporate)
      reg_code:
        apiResponse.data.corporate_profile.reg_code ||
        apiResponse.data.reg_code ||
        '',

      bookingType: 'all',
      serviceType: 'all',
      paymentForm: '',
      limit: 0,
      paymentRemark: '',

      services: [],
      restrictEmployees: false,

      autoTicketingServices: [],
      displayPricing: false,

      notepadEntries: [],

      invitationEmailDisabled: false,
      showFairOnly: false,

      profile_picture_light:
        apiResponse.data?.corporate_profile?.profile_picture_light_url || null,
      profile_picture_dark:
        apiResponse.data?.corporate_profile?.profile_picture_dark_url || null,

      selectedLogo: null,
      companyTitleEnabled: true,
      companyTitle: '',
      content: '',
      contentTitle: '',
      selectedBackgroundFile: null,
    };

    return transformedData;
  }

  onFormSubmit(clientData: ClientData) {
    this.submitted = true;
    this.loading = true;

    const hasLightLogo = clientData.profile_picture_light instanceof File;
    const hasDarkLogo = clientData.profile_picture_dark instanceof File;

    if (hasLightLogo || hasDarkLogo) {
      this.uploadLogosAndUpdate(clientData);
    } else {
      this.updateClientData(clientData);
    }
  }

  private uploadLogosAndUpdate(clientData: ClientData): void {
    const uploadPromises: Promise<any>[] = [];
    const userId = this.clientData?.user_id?.toString();

    if (!userId) {
      this.snackbarService.error('User ID is missing');
      this.loading = false;
      return;
    }

    if (clientData.profile_picture_light instanceof File) {
      const lightLogoPromise = this.clientService
        .uploadLightLogo(userId, clientData.profile_picture_light)
        .toPromise();
      uploadPromises.push(lightLogoPromise);
    }

    if (clientData.profile_picture_dark instanceof File) {
      const darkLogoPromise = this.clientService
        .uploadDarkLogo(userId, clientData.profile_picture_dark)
        .toPromise();
      uploadPromises.push(darkLogoPromise);
    }

    Promise.all(uploadPromises)
      .then((results) => {
        this.updateClientData(clientData);
      })
      .catch((error) => {
        this.loading = false;
        this.snackbarService.warning(
          'Logo upload failed, but proceeding with client update'
        );
        this.updateClientData(clientData);
      });
  }

  private updateClientData(clientData: ClientData): void {
    const updateData: any = {};
    const corporateId = this.clientId;
    if (!corporateId) {
      this.snackbarService.error('Corporate ID is missing');
      this.loading = false;
      return;
    }

    if (!clientData.name) {
      this.snackbarService.error('Company name is missing');
      this.loading = false;
      return;
    }

    updateData.corporate_id = corporateId;
    updateData.corporate_name = clientData.name; // Corporate name
    updateData.name = `${clientData.firstName} ${clientData.lastName}`.trim(); // User name
    updateData.corporate_remark = clientData.corporateRemark || ''; // Corporate remark
    updateData.reg_code = clientData.reg_code || ''; // Commercial Register Number

    // Handle title - convert string to number for API
    if (clientData.title) {
      updateData.title_id = clientData.title;
    }

    // Handle phone number - combine country code and mobile number
    if (clientData.countryCode && clientData.mobileNumber) {
      updateData.phone_number =
        `${clientData.countryCode} ${clientData.mobileNumber}`.trim();
    } else if (clientData.mobileNumber) {
      updateData.phone_number = clientData.mobileNumber;
    }

    // Add all other form fields
    Object.keys(clientData).forEach((key) => {
      if (
        clientData[key as keyof ClientData] !== null &&
        clientData[key as keyof ClientData] !== undefined
      ) {
        // Skip fields that are already mapped above
        if (
          key === 'name' ||
          key === 'corporateRemark' ||
          key === 'title' ||
          key === 'countryCode' ||
          key === 'mobileNumber' ||
          key === 'firstName' ||
          key === 'lastName'
        ) {
          return;
        }

        if (
          key === 'services' ||
          key === 'autoTicketingServices' ||
          key === 'notepadEntries'
        ) {
          updateData[key] = clientData[key as keyof ClientData];
        } else if (
          key === 'profile_picture_light' ||
          key === 'profile_picture_dark'
        ) {
          // Skip file objects - they should be URLs after upload
          // Only include if they are strings (URLs)
          if (typeof clientData[key as keyof ClientData] === 'string') {
            updateData[key] = clientData[key as keyof ClientData];
          }
        } else if (key === 'selectedLogo' || key === 'selectedBackgroundFile') {
          // Skip file uploads for now in JSON format
          // TODO: Handle file uploads properly in future updates
        } else {
          updateData[key] = clientData[key as keyof ClientData];
        }
      }
    });

    // Send the updated data to the API
    this.clientService
      .updateCorporate(
        Number(this.clientId),
        updateData as Partial<CreateCorporateRequest>
      )
      .subscribe({
        next: (response) => {
          this.snackbarService.success('Client updated successfully');
          this.loading = false;
          this.router.navigate(['alma/client']);
        },
        error: (error) => {
          this.snackbarService.error(error.message);
          this.loading = false;
        },
      });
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
