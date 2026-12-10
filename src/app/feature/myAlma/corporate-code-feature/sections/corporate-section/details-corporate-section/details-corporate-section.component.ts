import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { CorporateCodeService } from '../../../services/corporate-code.service';
import { CorporateService } from '../../../../../corporate/corporate.service';
import { CorporateCode } from '../../../models/corporate-code.interface';

@Component({
  selector: 'app-details-corporate-section',
  imports: [NgClass, TranslateModule, CustomBtnComponent, PageHeadComponent],
  templateUrl: './details-corporate-section.component.html',
  styleUrl: './details-corporate-section.component.css',
})
export class DetailsCorporateSectionComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly corporateCodeService = inject(CorporateCodeService);
  private readonly corporateService = inject(CorporateService);

  corporateDetails: any = { status: 'Deactivate' };
  corporateCode: CorporateCode | null = null;
  isLoading = false;
  error: string | null = null;

  ngOnInit() {
    this.loadCorporateDetails();
  }

  loadCorporateDetails() {
    const id = this.route.snapshot.params['id'];

    if (id) {
      this.isLoading = true;
      this.error = null;

      this.corporateCodeService
        .getCorporateCodeById(parseInt(id, 10))
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.corporateCode = response.data;
              this.updateCorporateDetails();
              this.loadCorporateName(parseInt(id, 10));
            } else {
              this.error = 'Failed to load corporate details';
            }
            this.isLoading = false;
          },
          error: () => {
            this.error = 'Failed to load corporate code details';
            this.isLoading = false;
          },
        });
    }
  }

  private loadCorporateName(corporateId: number) {
    this.corporateService
      .getAllCorporates()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          const match = Array.isArray(res?.data)
            ? res.data.find((c: any) => c.user_id === corporateId)
            : null;
          if (match) {
            this.corporateDetails.corporateName =
              match.name || this.corporateDetails.corporateName;
          }
        },
        error: () => {},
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
        supplier:
          this.corporateCode.code_provider?.name || 'Unknown Provider',
        ppc: this.corporateCode.code_name || '-Not set-',
        travelType:
          this.corporateCode.code_category?.name || 'Unknown Category',
        osiMark: this.corporateCode.description || '-Not set-',
        promotionalText: this.corporateCode.promotional_text
          ? Array.isArray(this.corporateCode.promotional_text)
            ? this.corporateCode.promotional_text.join(', ')
            : this.corporateCode.promotional_text
          : '-Not set-',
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

      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '-Not set-';
    }
  }

  getStatusClass(status: string): string {
    const safeStatus = (status || '').toString().toLowerCase();
    return safeStatus === 'activate' ? 'status-active' : 'status-inactive';
  }
}
