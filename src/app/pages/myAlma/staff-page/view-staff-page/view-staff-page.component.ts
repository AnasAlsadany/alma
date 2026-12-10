import { Component, OnDestroy } from '@angular/core';
import { StaffDetailsComponent } from "../../../../feature/myAlma/staff/staff-details/staff-details.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-view-staff-page',
  imports: [StaffDetailsComponent, CustomBtnComponent, TranslateModule, PageHeadComponent],
  templateUrl: './view-staff-page.component.html',
  styleUrl: './view-staff-page.component.css' ,
  standalone: true,

})
export class ViewStaffPageComponent implements OnDestroy {
  staffUpdatedName: string = '';
  staffStatus: string = '';
  padgeClass: string = '';
  staffId: string = '';
  private statusType: 'active' | 'inactive' | 'pending' | null = null;
  private destroy$ = new Subject<void>();

  constructor(private router: Router , private translate: TranslateService) {
    // Subscribe to language changes to update badge status
    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.statusType) {
          this.updateBadgeStatus();
        }
      });
  }

  onStaffData(staff: any): void {
    this.staffUpdatedName = staff.staff_profile.first_name + ' ' + staff.staff_profile.last_name;
    this.statusType = staff.is_active ? 'active' : 'inactive';
    this.updateBadgeStatus();
    this.staffId = staff.id;
  }

  private updateBadgeStatus(): void {
    if (!this.statusType) return;

    if (this.statusType === 'active') {
      this.staffStatus = this.translate.instant('ACTIVE');
      this.padgeClass = 'active';
    } else if (this.statusType === 'inactive') {
      this.staffStatus = this.translate.instant('INACTIVE');
      this.padgeClass = 'inactive';
    } else if (this.statusType === 'pending') {
      this.staffStatus = this.translate.instant('PENDING');
      this.padgeClass = 'pending';
    }
  }

  onEdit(): void {
    this.router.navigate(['/alma/staff/edit', this.staffId]);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
