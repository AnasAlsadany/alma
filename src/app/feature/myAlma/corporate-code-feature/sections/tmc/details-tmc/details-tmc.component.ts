import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { CorporateCodeService } from '../../../services/corporate-code.service';
import { CorporateCode } from '../../../models/corporate-code.interface';



@Component({
  selector: 'app-details-tmc',
  imports: [
    CommonModule,
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent,
  ],
  templateUrl: './details-tmc.component.html',
  styleUrl: './details-tmc.component.css',
})
export class DetailsTmcComponent implements OnInit {
  tmcDetails: any = {
    exclusions: [], // Initialize with empty array to prevent template errors
    airlineName: '',
    corporateCode: '',
    validFrom: '',
    expiresOn: '',
    supplier: '',
    ppc: '',
    travelType: '',
    osiMark: '',
    promotionalText: '',
    status: ''
  };

  // API data
  corporateCode: CorporateCode | null = null;
  isLoading = false;
  error: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private corporateCodeService: CorporateCodeService,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    // Load TMC details from service or route params
    this.loadTmcDetails();
  }

  loadTmcDetails() {
    const id = this.route.snapshot.params['id'];

    // Prevent multiple simultaneous API calls
    if (this.isLoading) {
      return;
    }

    if (id) {
      this.isLoading = true;
      this.error = null;

      this.corporateCodeService
        .getTmcCodeById(parseInt(id, 10))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.corporateCode = response.data;
              this.updateTmcDetails();
            }
            this.isLoading = false;
          },
          error: (error) => {
            this.error = this.translate.instant('TMC.ERROR_FAILED_TO_LOAD_TMC_DETAILS');
            this.isLoading = false;
          },
        });
    } else {
      this.error = this.translate.instant('TMC.ERROR_NO_TMC_ID_PROVIDED');
    }
  }

  updateTmcDetails() {
    if (this.corporateCode) {
      this.tmcDetails = {
        id: this.corporateCode.id.toString(),
        airlineName: this.corporateCode.code_category?.name || 'Unknown Category',
        corporateCode: this.corporateCode.code,
        validFrom: this.corporateCode.validity_start_date
          ? this.formatDate(this.corporateCode.validity_start_date)
          : '-Not set-',
        expiresOn: this.corporateCode.validity_end_date
          ? this.formatDate(this.corporateCode.validity_end_date)
          : '-Not set-',
        supplier: this.corporateCode.code_provider?.name || 'Unknown Provider',
        ppc: this.corporateCode.code_name || '-Not set-',
        travelType: this.corporateCode.travel_type || 'Not set',
        exclusions: this.getExcludedCorporateNames(),
        osiMark: this.corporateCode.description || '-Not set-',
        promotionalText: this.corporateCode.promotional_text ?
          (Array.isArray(this.corporateCode.promotional_text) ?
            this.corporateCode.promotional_text.join(', ') :
            this.corporateCode.promotional_text) : '-Not set-',
        status: this.corporateCode.is_active ? 'Activate' : 'Deactivate',
        // Additional fields from API that could be displayed
        corporateName: this.corporateCode.corporate?.name || 'Unknown Corporate',
        commissionRate: this.corporateCode.commission_rate || 'N/A',
        discountRate: this.corporateCode.discount_rate || 'N/A',
        priority: this.corporateCode.priority || 0,
        createdBy: this.corporateCode.creator?.name || 'Unknown',
        createdAt: this.corporateCode.created_at ? this.formatDate(this.corporateCode.created_at) : 'N/A',
        updatedAt: this.corporateCode.updated_at ? this.formatDate(this.corporateCode.updated_at) : 'N/A'
      };

    }
  }

  onEditSetup() {
    // Navigate to edit TMC page
    this.router.navigate(['/alma/edit-tmc', this.tmcDetails.id]);
  }

  getExcludedCorporateNames(): string[] {
    if (this.corporateCode && (this.corporateCode as any).excluded_corporate_users) {
      return (this.corporateCode as any).excluded_corporate_users.map((user: any) => user.name || 'Unknown Corporate');
    }
    return [];
  }

  formatDate(dateString: string): string {
    if (dateString === '-Not set-') {
      return dateString;
    }

    try {
      const date = new Date(dateString);
      // Format as DD/MM/YYYY
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      return dateString;
    }
  }

  getStatusClass(status: string): string {
    return status.toLowerCase() === 'activate'
      ? 'status-active'
      : 'status-inactive';
  }
}
