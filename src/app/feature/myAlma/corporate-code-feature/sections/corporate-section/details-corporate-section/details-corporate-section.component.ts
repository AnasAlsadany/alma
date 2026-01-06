import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { CorporateCodeService } from '../../../services/corporate-code.service';
import { CorporateService } from '../../../../../corporate/corporate.service';
import { CorporateCode } from '../../../models/corporate-code.interface';



@Component({
  selector: 'app-details-corporate-section',
  imports: [
    CommonModule,
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent,
  ],
  templateUrl: './details-corporate-section.component.html',
  styleUrl: './details-corporate-section.component.css',
})
export class DetailsCorporateSectionComponent implements OnInit {
  corporateDetails: any = { status: 'Deactivate' };

  // API data
  corporateCode: CorporateCode | null = null;
  isLoading = false;
  error: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private corporateCodeService: CorporateCodeService,
    private corporateService: CorporateService
  ) {}

  ngOnInit() {
    // Load corporate details from service or route params
    this.loadCorporateDetails();
  }

  loadCorporateDetails() {
    const id = this.route.snapshot.params['id'];

    if (id) {
      this.isLoading = true;
      this.error = null;

      this.corporateCodeService
        .getCorporateCodeById(parseInt(id, 10))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.corporateCode = response.data;
              this.updateCorporateDetails();

              // Fetch corporate name since API response doesn't include it
              this.loadCorporateName(parseInt(id, 10));
            } else {
              this.error = 'Failed to load corporate details';
            }
            this.isLoading = false;
          },
          error: (error) => {
            this.error = 'Failed to load corporate code details';
            this.isLoading = false;
          },
        });
    }
  }

  private loadCorporateName(corporateId: number) {
    this.corporateService.getAllCorporates().subscribe({
      next: (res: any) => {
        const match = Array.isArray(res?.data)
          ? res.data.find((c: any) => c.user_id === corporateId)
          : null;
        if (match) {
          this.corporateDetails.corporateName =
            match.name || this.corporateDetails.corporateName;
        }
      },
      error: () => {
        // silently ignore; keep fallback name
      },
    });
  }

  updateCorporateDetails() {
    if (this.corporateCode) {
      this.corporateDetails = {
        id: this.corporateCode.id.toString(),
        corporateName:
          this.corporateCode.corporate?.name || 'Unknown Corporate',
        airlineName:
          this.corporateCode.code_provider?.name || 'Unknown Provider',
        corporateCode: this.corporateCode.code,
        validFrom: this.corporateCode.validity_start_date
          ? this.formatDate(this.corporateCode.validity_start_date)
          : '-Not set-',
        expiresOn: this.corporateCode.validity_end_date
          ? this.formatDate(this.corporateCode.validity_end_date)
          : '-Not set-',
        supplier: this.corporateCode.code_provider?.name || 'Unknown Provider',
        ppc: this.corporateCode.code_name || '-Not set-',
        travelType:
          this.corporateCode.code_category?.name || 'Unknown Category',
        osiMark: this.corporateCode.description || '-Not set-',
        promotionalText: this.corporateCode.promotional_text ?
          (Array.isArray(this.corporateCode.promotional_text) ?
            this.corporateCode.promotional_text.join(', ') :
            this.corporateCode.promotional_text) : '-Not set-',
        status: this.corporateCode.is_active ? 'Activate' : 'Deactivate',
      };
    }
  }

  onEditSetup() {
    this.router.navigate([
      '/alma/edit-corporate-section',
      this.corporateDetails.id,
    ]);
  }

  formatDate(dateString: string): string {
    if (dateString === '-Not set-' || !dateString) {
      return '-Not set-';
    }

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return '-Not set-';
      }

      // Format as DD/MM/YYYY
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch (error) {
      return '-Not set-';
    }
  }

  getStatusClass(status: string): string {
    const safeStatus = (status || '').toString().toLowerCase();
    return safeStatus === 'activate' ? 'status-active' : 'status-inactive';
  }
}
