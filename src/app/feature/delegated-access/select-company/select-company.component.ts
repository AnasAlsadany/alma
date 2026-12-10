import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import {
  DelegatedAccessService,
  extractCorporates,
} from '../delegated-access.service';
import { DelegatedAssignment } from '../delegated-access.model';

@Component({
  selector: 'app-select-company',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './select-company.component.html',
  styleUrl: './select-company.component.css',
})
export class SelectCompanyComponent implements OnInit {
  private readonly delegated = inject(DelegatedAccessService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly companies = signal<DelegatedAssignment[]>([]);
  readonly loading = signal(true);
  readonly switchingId = signal<number | null>(null);
  readonly activeCorporateId = this.delegated.state;

  ngOnInit(): void {
    this.delegated.corporates().subscribe({
      next: (body) => {
        this.companies.set(extractCorporates(body).filter((item) => item.is_active));
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.LOAD_FAILED'));
      },
    });
  }

  isActive(company: DelegatedAssignment): boolean {
    const current = this.activeCorporateId();
    return !!current.active && current.corporate_admin_id === company.corporate_admin_id;
  }

  companyName(company: DelegatedAssignment): string {
    return company.corporate?.name || `#${company.corporate_admin_id}`;
  }

  companyLine(company: DelegatedAssignment): string {
    return company.corporate?.email || company.corporate?.reg_code || '';
  }

  enter(company: DelegatedAssignment): void {
    if (this.switchingId() != null) {
      return;
    }
    this.switchingId.set(company.corporate_admin_id);
    this.delegated.switchCorporate(company.corporate_admin_id).subscribe({
      next: () => {
        this.switchingId.set(null);
        this.router.navigate(['/corporate']);
      },
      error: (error) => {
        this.switchingId.set(null);
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.SWITCH_FAILED'));
      },
    });
  }
}
